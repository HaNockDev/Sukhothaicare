# SukhothaiCare อสม. Survey — Backend API Specification

สำหรับทีมที่ดูแล backend เดิมของ **sukhothaicare.in.th** นำไปเพิ่มเป็น endpoint
ชุดใหม่ (ไม่ใช่ระบบแยก) เพื่อรับข้อมูลจากแอปสำรวจกลุ่มเปราะบาง (repo นี้) และส่ง
pin/heatmap กลับไปแสดงบนแผนที่สาธารณะที่มีอยู่แล้ว

ฝั่งแอป (client) เก็บข้อมูลแบบ local-first ใน IndexedDB อยู่แล้ว (ดู
`src/db/schema.ts`, `src/types/household.ts`) และ sync ขึ้น backend เมื่อมีสัญญาณเท่านั้น,
API ชุดนี้จึงต้องเป็น **idempotent** และรับ batch ได้ เพราะอุปกรณ์หนึ่งเครื่อง
อาจออฟไลน์หลายวันแล้ว sync ข้อมูลหลายครัวเรือนพร้อมกันทีเดียว

---

## 1. ภาพรวม

|                 |                                                                                              |
| --------------- | -------------------------------------------------------------------------------------------- |
| Base path แนะนำ | `/api/v1/vulnerable-households/...` (namespace แยกจาก endpoint เดิมของแพลตฟอร์ม เพื่อไม่ชนของเดิม) |
| รูปแบบข้อมูล       | JSON ทั้งหมด                                                                                   |
| Auth            | ใช้ระบบ auth/session เดิมของแพลตฟอร์ม, ดูหัวข้อ [6. Auth & สิทธิ์](#6-auth--สิทธิ์)                      |
| Database        | แนะนำ MongoDB (NoSQL) ตามที่ตกลงกัน, 2 collections: `households`, `household_audit_log`         |
| Timezone        | ทุก timestamp เป็น ISO-8601 UTC (`2026-12-06T08:30:00.000Z`)                                   |

---

## 2. Endpoint สรุป

| Method  | Path                                              | ใช้งานโดย                   | คำอธิบาย                                                     |
| ------- | ------------------------------------------------- | -------------------------- | ----------------------------------------------------------- |
| `POST`  | `/households/sync`                                | แอป อสม.                   | รับข้อมูลครัวเรือนแบบ batch (upsert, idempotent)                 |
| `GET`   | `/households`                                     | แอป อสม. + หน้าตรวจสอบ      | ดึงรายการครัวเรือน (filter ได้)                                 |
| `GET`   | `/households/:householdUuid`                      | ทั้งสองฝั่ง                    | ดึงรายละเอียดครัวเรือนเดียว                                      |
| `PATCH` | `/households/:householdUuid/sections/:sectionKey` | สสจ. (หน้า HouseholdDetail) | อนุมัติ/ตีกลับรายส่วน                                             |
| `PATCH` | `/households/:householdUuid/status`               | สสจ.                       | อนุมัติ/ตีกลับทั้งฉบับ                                              |
| `GET`   | `/households/:householdUuid/audit-log`            | สสจ. / ผู้ดูแลระบบ            | ประวัติการเปลี่ยนแปลงทั้งหมด                                      |
| `POST`  | `/households/:householdUuid/photos`               | แอป อสม.                   | อัปโหลดรูปถ่าย 1 รูป (multipart) ดู §3.1                         |
| `GET`   | `/households/:householdUuid/photos/:assetId`      | ทั้งสองฝั่ง                    | ดึงไฟล์รูป (stream)                                            |
| `GET`   | `/map/vulnerable-households.geojson`              | แผนที่สาธารณะเดิม             | GeoJSON สำหรับ pin/heatmap (เฉพาะที่อนุมัติแล้ว + ตัดข้อมูลอ่อนไหวออก) |

---

## 3. `POST /households/sync`

รับจากแอปตอนมีสัญญาณ อาจมีได้ทั้งครัวเรือนใหม่และครัวเรือนที่เคย sync ไปแล้วแต่มี
การแก้ไขเพิ่ม (offline edit), ฝั่ง backend ต้อง **upsert ด้วย `householdUuid`**
เป็น key เสมอ (ห้ามใช้ auto-increment id เป็น key หลัก เพราะอุปกรณ์หลายเครื่อง
สร้างพร้อมกันตอนออฟไลน์ได้)

### Request

```json
{
	"deviceId": "device-8f2a1c",
	"households": [
		{
			"householdUuid": "b3b1b8d2-....",
			"surveyor": {
				"name": "นางสมศรี ใจดี",
				"role": "asm_apr",
				"roleOtherText": "",
				"address": "...",
				"phone": "08xxxxxxxx",
				"lineId": ""
			},
			"location": { "lat": 17.0068, "lng": 99.8265 },
			"addressText": "...",
			"access": {
				"accessType": "narrow_alley_no_vehicle",
				"landmark": "ถัดจากวัด...",
				"notes": "..."
			},
			"houseStructure": "stilt_house",
			"goBagStatus": "incomplete",
			"photos": [
				{
					"assetId": "<base64 หรือ pre-signed upload id>",
					"caption": "",
					"takenAt": "2026-12-06T08:00:00.000Z"
				}
			],
			"photoNote": "",
			"members": [
				{
					"memberId": "4b2e....",
					"name": "...",
					"caregiverName": "...",
					"caregiverPhone": "...",
					"memberContact": "...",
					"hospitalName": "...",
					"insuranceType": "gold_card",
					"riskLevel": "high_yellow",
					"riskCriteria": ["ผู้สูงอายุ 60 ปีขึ้นไปที่อยู่คนเดียว"],
					"evacNeeds": {
						"types": ["ต้องพกยาประจำตัวติดตัว"],
						"medicationNote": "...",
						"otherNote": ""
					},
					"mood": {
						"category": "normal",
						"consentGiven": true,
						"assessedAt": "2026-12-06T08:10:00.000Z"
					},
					"healthDataConsent": true
				}
			],
			"review": {
				"status": "submitted",
				"reviewedBy": null,
				"reviewedAt": null,
				"rejectReason": null,
				"sectionStatus": {}
			},
			"syncMeta": {
				"deviceId": "device-8f2a1c",
				"createdOfflineAt": "2026-12-05T03:14:00.000Z",
				"syncedAt": null,
				"lastModifiedAt": "2026-12-06T07:58:00.000Z"
			}
		}
	]
}
```

> **รูปภาพและลำดับการส่ง:** ฟิลด์ `photos[].assetId` ฝั่งแอปตอนออฟไลน์เป็น id
> ชั่วคราวในเครื่อง (`local:<id>`) แอปส่งข้อมูลผ่าน `syncAll()` ใน `src/services/sync.ts`
> ตามลำดับนี้
>
> 1. แทน `local:` ที่อัปโหลดรูปไปแล้วด้วย `assetId` จาก server ก่อน เพื่อไม่ให้ id
>    ในเครื่องที่ค้างอยู่ไปทับ id ที่ถูกต้องบน server
> 2. ส่งครัวเรือนที่ยังไม่ sync เข้า endpoint นี้ ครั้งละไม่เกิน 25 ครัวเรือน
> 3. อัปโหลดรูปผ่าน `POST /households/:householdUuid/photos` (ดู §3.1) เฉพาะ
>    ครัวเรือนที่ server รู้จักแล้ว ถ้าได้ `404`, `409 PHOTO_LIMIT`, `413` หรือ `415`
>    แอปจะไม่ส่งรูปนั้นซ้ำ error อื่นจะลองใหม่รอบถัดไป
> 4. ครัวเรือนที่เพิ่งได้ `assetId` จริงแทน `local:` จะถูกส่งเข้า endpoint นี้อีกครั้ง
>    ครัวเรือนใหม่ที่มีรูปจึงถูกส่ง 2 ครั้ง ครั้งแรกยังเป็น `local:` ครั้งที่สองเป็น id จริง
>
> บัญชีผู้ตรวจสอบ (`reviewer`) ไม่ส่งข้อมูลเข้า endpoint นี้เลย ผลการตรวจส่งผ่าน
> `PATCH` ใน §5

### ฟิลด์ที่ sync รับและฟิลด์ที่ server เป็นเจ้าของ

sync รับเฉพาะฟิลด์ที่ผู้สำรวจเป็นเจ้าของ (ที่อยู่, พิกัด, ลักษณะบ้าน, สมาชิก,
ผู้ดูแล, รูป ฯลฯ) ฟิลด์ที่ server เป็นเจ้าของจะถูก **ละเลย** แม้ client ส่งมา:

- `review`: ยกเว้นผู้สำรวจตั้ง `review.status` เป็น `draft` หรือ `submitted` ได้
  ส่วน `approved` / `rejected` และ `sectionStatus` มาจาก สสจ. ผ่าน §5 เท่านั้น
- `displayCode`
- `ownerUserId`: server ใช้ id จาก token เสมอ
- `syncMeta`

ถ้า `householdUuid` ที่ส่งมาเป็นของผู้สำรวจคนอื่น item นั้นได้ `status: "forbidden"`
และไม่มีอะไรเปลี่ยน ส่วน item อื่นใน batch ยังถูกประมวลผลตามปกติ

### ตรรกะฝั่ง backend (upsert)

0. ถ้า `households` array ของ request นี้มีมากกว่า **50 รายการ** → ปฏิเสธทั้ง
   request ด้วย `413` (ดูรายละเอียดใน §10 ข้อ 4), ไม่ process บางส่วนแล้วทิ้งที่เหลือ
1. หา document ใน `households` ด้วย `householdUuid`
2. **ไม่พบ** → insert ใหม่ + generate `displayCode` **รันต่อตำบล/หมู่บ้าน** เช่น
   `BAN-MUANG-0042` (ดูรูปแบบเต็มใน §10 ข้อ 1) + set `syncMeta.syncedAt = now()`
3. **พบแล้ว** → เทียบ `syncMeta.lastModifiedAt` ที่ส่งมา กับที่เก็บไว้
    - ถ้าใหม่กว่า → merge เฉพาะฟิลด์ที่เปลี่ยน, เขียน `household_audit_log` 1
      entry ต่อฟิลด์ที่เปลี่ยน (field path, old value, new value, changedBy,
      source=`survey_app_offline`)
    - ถ้าเก่ากว่าหรือเท่ากัน → ข้าม ไม่เขียนทับ (กัน offline device เก่าทับข้อมูล
      ที่ สสจ. แก้ไปแล้วหลัง sync รอบก่อน)
4. **ห้าม sync ทับข้อมูลที่ `review.status` เป็น `approved` หรือ `rejected` แล้ว**
   จากฝั่งแอปสำรวจ, ครัวเรือนที่ผ่านการตรวจสอบแล้วแก้ไขได้เฉพาะผ่าน endpoint
   ของฝั่ง สสจ. เท่านั้น (ป้องกันข้อมูลที่อนุมัติแล้วเปลี่ยนโดยไม่มีการตรวจซ้ำ)

### Response

```json
{
	"results": [
		{ "householdUuid": "b3b1b8d2-....", "status": "created", "displayCode": "BAN-MUANG-0042" },
		{ "householdUuid": "c91a....", "status": "updated", "displayCode": "WANG-TONG-0017" },
		{ "householdUuid": "d02f....", "status": "skipped_stale" }
	]
}
```

`status` ที่เป็นไปได้: `created` · `updated` · `skipped_stale` · `rejected_locked` (กรณี #4 ด้านบน) · `forbidden` (uuid เป็นของผู้สำรวจคนอื่น) · `error` (พร้อม `message`)

---

## 3.1 `POST /households/:householdUuid/photos`

`multipart/form-data` ฟิลด์ `photo` (ไฟล์ 1 ไฟล์) และฟิลด์ข้อความ `clientPhotoId` (ไม่บังคับ: ตัวอักษร ตัวเลข และขีด ยาวไม่เกิน 64 ตัว)

- รับเฉพาะ `image/jpeg` และ `image/webp` ขนาดไม่เกิน 2 MB และไม่เกิน 6 รูปต่อครัวเรือน
- รูปใหม่ตอบ `201 {"assetId": "..."}`
- ถ้าส่ง `clientPhotoId` ที่เคยเก็บไว้แล้วสำหรับครัวเรือนนี้ จะตอบ `200` พร้อม `assetId` เดิม และไม่เก็บซ้ำ ทำให้ retry ได้อย่างปลอดภัยเมื่อ response หาย
- error: `400` (ไม่มีฟิลด์ `photo` หรือ upload ผิดรูป) · `404` (ไม่ใช่ครัวเรือนของผู้เรียก) · `409 PHOTO_LIMIT` (ครบ 6 รูปแล้ว) · `413 PHOTO_TOO_LARGE` · `415 UNSUPPORTED_MEDIA_TYPE`

`GET /households/:householdUuid/photos/:assetId` ส่งไฟล์รูปกลับพร้อม content type ที่เก็บไว้ ตอบ `404` ถ้าผู้เรียกมองไม่เห็นครัวเรือนนั้น หรือรูปไม่ได้เป็นของครัวเรือนนั้น

แอปส่ง `Authorization: Bearer <access token>` เท่านั้น ไม่ส่ง `X-User-Id` อีกต่อไป

---

## 4. `GET /households`

สิทธิ์การอ่าน: ผู้สำรวจ (`surveyor`) อ่านได้เฉพาะครัวเรือนของตัวเอง ผู้ตรวจสอบ
(`reviewer`) อ่านได้ทุกครัวเรือน ผู้อื่นหรือครัวเรือนที่ไม่ใช่ของตัวเองได้ `404`
(ไม่ใช่ `403` เพื่อไม่เปิดเผยว่ามีครัวเรือนนั้นอยู่) กติกาเดียวกันใช้กับ
`GET /households/:householdUuid`

Query params: `status` (`submitted|pending_review|approved|rejected`), `riskLevel`,
`updatedSince` (ISO timestamp, สำหรับหน้า ApproveList), `bbox` (สำหรับดึงเฉพาะ
พื้นที่ที่แสดงบนแผนที่ปัจจุบัน)

Response: array ของ household object เดียวกับ schema ใน §3, ฝั่งแอปใช้ query นี้
syncs แบบสองทาง (pull การเปลี่ยนแปลงจาก สสจ. กลับลง local IndexedDB ด้วย เช่น
กรณี `rejected` แล้วต้องกลับไปแก้)

---

## 5. การอนุมัติ/ตีกลับ (สสจ.)

### `PATCH /households/:householdUuid/sections/:sectionKey`

`sectionKey` คือ `location` | `house` | `member:<memberId>` (ตรงกับ
`review.sectionStatus` ใน data model ของแอป)

```json
{ "status": "approved", "reviewedBy": "<user id ของผู้ตรวจ>" }
```

เขียน `household_audit_log` entry ที่ `source = "review_portal"` เสมอ

### `PATCH /households/:householdUuid/status`

```json
{ "status": "approved", "reviewedBy": "<user id>" }
```

หรือ

```json
{ "status": "rejected", "reviewedBy": "<user id>", "rejectReason": "..." }
```

**กติกาฝั่ง backend ต้อง enforce (ไม่ใช่แค่ฝั่ง UI):** ปฏิเสธ request นี้ด้วย
`409 Conflict` ถ้า `sectionStatus` ยังไม่ `approved` ครบทุกส่วน (location, house,
สมาชิกทุกคน), ฝั่งแอปมี guard นี้อยู่แล้วแต่ backend ต้องเช็คซ้ำ เพราะ client เชื่อ
ไม่ได้ 100%

---

## 6. Auth & สิทธิ์

ใช้ auth/session mechanism เดิมของแพลตฟอร์ม (ไม่ได้ออกแบบใหม่ในเอกสารนี้ เพราะ
ไม่ทราบรายละเอียด auth เดิม), สิ่งที่ endpoint ชุดนี้ต้องการจากระบบ auth เดิม:

- **บทบาทใหม่ 2 แบบ** (หรือ map เข้ากับ role เดิมที่มีอยู่): `surveyor` (อสม., เข้าถึง
  ได้แค่ `POST /sync` และ `GET /households` เฉพาะที่ตัวเอง sync เอง) และ
  `reviewer` (สสจ., เข้าถึง endpoint อนุมัติ/ตีกลับ และเห็นข้อมูลเต็มทุกครัวเรือน)
- **endpoint แผนที่สาธารณะ** (`/map/...geojson`, §7) **ไม่ต้อง login** แต่ต้องกรอง
  ฟิลด์อ่อนไหวออกตามที่ระบุด้านล่าง

---

## 7. `GET /map/vulnerable-households.geojson`

Endpoint นี้คือจุดเชื่อมกับแผนที่สาธารณะที่มีอยู่แล้วบน sukhothaicare.in.th
(Leaflet + OpenStreetMap tiles), ตอบกลับเป็น GeoJSON `FeatureCollection` ที่
แผนที่เดิมนำไป plot เป็น pin หรือ heatmap layer ได้ทันที

```json
{
	"type": "FeatureCollection",
	"features": [
		{
			"type": "Feature",
			"geometry": { "type": "Point", "coordinates": [99.8265, 17.0068] },
			"properties": {
				"displayCode": "BAN-MUANG-0042",
				"memberCount": 2,
				"highestRiskLevel": "critical_red",
				"houseStructure": "stilt_house"
			}
		}
	]
}
```

**กฎสำคัญ (PDPA):**

1. แสดงเฉพาะครัวเรือนที่ `review.status == "approved"` เท่านั้น
2. **ตัดข้อมูลระบุตัวตนออกทั้งหมด** จาก properties, ห้ามมี ชื่อ, เบอร์โทร, LINE ID,
   รายละเอียดสุขภาพจิต, ที่อยู่แบบละเอียด ส่งออกทาง endpoint สาธารณะนี้เด็ดขาด
   มีแค่ `displayCode` / จำนวนสมาชิก / ระดับความเสี่ยงสูงสุด / query มาจาก MongoDB
   aggregation (`$unwind` + `$group`) ไม่ใช่ field ที่เก็บซ้ำไว้
3. ถ้าต้องการ heatmap ความหนาแน่น (ตามที่ตกลงกัน "ครัวเรือน (1 หมุด) ⟶
   ผู้เปราะบางหลายคน") ให้ frontend ของแผนที่เดิมคำนวณ heatmap จาก `memberCount`
   ต่อจุดที่ endpoint นี้ส่งไป ไม่ต้องสร้าง endpoint แยกสำหรับ heatmap

Endpoint แบบเดียวกันแต่ **ต้อง login เป็น reviewer** (`GET /households` ปกติ
ตาม §4) จะได้ข้อมูลเต็มสำหรับหน้าตรวจสอบภายใน, endpoint สาธารณะกับ endpoint
ภายในจึงแยกกันชัดเจนตามหัวข้อนี้

---

## 8. `GET /households/:householdUuid/audit-log`

```json
[
	{
		"householdUuid": "b3b1b8d2-....",
		"memberId": null,
		"fieldPath": "review.status",
		"oldValue": "draft",
		"newValue": "submitted",
		"changedBy": "นางสมศรี ใจดี",
		"changedAt": "2026-12-06T07:58:00.000Z",
		"source": "survey_app_offline"
	}
]
```

`source` เป็นหนึ่งใน `survey_app_offline` | `review_portal` | `admin_correction`,
ให้ backend เขียน entry ใหม่เสมอ ห้าม update entry เดิม (append-only ตามที่
ตกลงกัน เพื่อ track การเปลี่ยนแปลงได้ครบ)

---

## 9. Error format (ทุก endpoint)

```json
{
	"error": {
		"code": "VALIDATION_ERROR",
		"message": "location.lat is required",
		"field": "location.lat"
	}
}
```

HTTP status ที่แนะนำ:

- `400` validation
- `401` ไม่ได้ login
- `403` role ไม่มีสิทธิ์
- `404` ไม่พบ household (หรือไม่ใช่ของผู้เรียก)
- `409` section ยังไม่ครบตาม §5 หรือ `PHOTO_LIMIT` (§3.1)
- `413` batch/รูปใหญ่เกิน
- `415` ชนิดไฟล์ไม่รองรับ
- `500` unexpected

---

## 10. ข้อตัดสินใจที่ยืนยันแล้ว

(เดิมเป็นหัวข้อ "สิ่งที่ต้องตัดสินใจเพิ่ม", ได้รับการยืนยันจากเจ้าของโปรเจกต์
แล้วตามด้านล่าง ให้ทีม backend ยึดตามนี้)

1. **รูปแบบ `displayCode`**: **รันต่อตำบล/หมู่บ้าน** เช่น `BAN-MUANG-0007`
   (ไม่ใช่รันต่ออำเภอ/ปีตามตัวอย่างเดิมในเอกสารนี้, ตัวอย่าง `STK-2026-00042`
   ที่เห็นใน §3/§7 ด้านบนเป็นแค่ placeholder รูปแบบ ให้ทีม backend แทนด้วย
   รูปแบบตำบล/หมู่บ้านจริงตอน implement) ต้องมีตารางอ้างอิงรหัสตำบล/หมู่บ้าน
   ที่ตรงกับที่แพลตฟอร์มเดิมใช้อยู่ เพื่อให้รันเลขต่อท้ายไม่ชนกัน
2. **Object storage สำหรับรูปถ่าย**: **ใช้ object storage เดิมที่แพลตฟอร์มมีอยู่
   แล้ว** ไม่ต้องตั้งใหม่ ทีม backend ออกแบบ pre-signed upload flow ให้ endpoint
   `POST /households/sync` ใช้ provider เดิมนี้
3. **Auth role mapping**: **เพิ่ม role ใหม่ 2 ตัว (`surveyor`, `reviewer`) เข้า
   ในตารางผู้ใช้/ระบบสิทธิ์เดิม** ไม่ทำระบบสิทธิ์แยก
4. **Rate limit / batch size cap**: `POST /households/sync` **รับได้สูงสุด
   50 ครัวเรือนต่อ 1 request** ถ้าอุปกรณ์มีมากกว่านั้นค้างอยู่ (ออฟไลน์นานผิดปกติ)
   ฝั่งแอปต้องแบ่งส่งเป็นหลาย request เอง (pagination ฝั่ง client), backend
   ตอบกลับ `413 Payload Too Large` พร้อม `{ "error": { "code": "BATCH_TOO_LARGE", "limit": 50 } }`
   ถ้า request เกินจำนวนนี้ ไม่ใช่ process แค่ 50 รายการแรกแล้วเงียบ ๆ ทิ้งที่เหลือ
