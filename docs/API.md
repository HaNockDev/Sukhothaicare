# SukhothaiCare อสม. Survey — Backend API Specification

สำหรับทีมที่ดูแล backend เดิมของ **sukhothaicare.in.th** นำไปเพิ่มเป็น endpoint
ชุดใหม่ (ไม่ใช่ระบบแยก) เพื่อรับข้อมูลจากแอปสำรวจกลุ่มเปราะบาง (repo นี้) และส่ง
pin/heatmap กลับไปแสดงบนแผนที่สาธารณะที่มีอยู่แล้ว

ฝั่งแอป (client) เก็บข้อมูลแบบ local-first ใน IndexedDB อยู่แล้ว (ดู
`src/lib/db.ts`, `src/lib/types.ts`) และ sync ขึ้น backend เมื่อมีสัญญาณเท่านั้น
— API ชุดนี้จึงต้องเป็น **idempotent** และรับ batch ได้ เพราะอุปกรณ์หนึ่งเครื่อง
อาจออฟไลน์หลายวันแล้ว sync ข้อมูลหลายครัวเรือนพร้อมกันทีเดียว

---

## 1. ภาพรวม

| | |
|---|---|
| Base path แนะนำ | `/api/v1/vulnerable-households/...` (namespace แยกจาก endpoint เดิมของแพลตฟอร์ม เพื่อไม่ชนของเดิม) |
| รูปแบบข้อมูล | JSON ทั้งหมด |
| Auth | ใช้ระบบ auth/session เดิมของแพลตฟอร์ม — ดูหัวข้อ [6. Auth & สิทธิ์](#6-auth--สิทธิ์) |
| Database | แนะนำ MongoDB (NoSQL) ตามที่ตกลงกัน — 2 collections: `households`, `household_audit_log` |
| Timezone | ทุก timestamp เป็น ISO-8601 UTC (`2026-12-06T08:30:00.000Z`) |

---

## 2. Endpoint สรุป

| Method | Path | ใช้งานโดย | คำอธิบาย |
|---|---|---|---|
| `POST` | `/households/sync` | แอป อสม. | รับข้อมูลครัวเรือนแบบ batch (upsert, idempotent) |
| `GET` | `/households` | แอป อสม. + หน้าตรวจสอบ | ดึงรายการครัวเรือน (filter ได้) |
| `GET` | `/households/:householdUuid` | ทั้งสองฝั่ง | ดึงรายละเอียดครัวเรือนเดียว |
| `PATCH` | `/households/:householdUuid/sections/:sectionKey` | สสจ. (หน้า ApproveDetail) | อนุมัติ/ตีกลับรายส่วน |
| `PATCH` | `/households/:householdUuid/status` | สสจ. | อนุมัติ/ตีกลับทั้งฉบับ |
| `GET` | `/households/:householdUuid/audit-log` | สสจ. / ผู้ดูแลระบบ | ประวัติการเปลี่ยนแปลงทั้งหมด |
| `GET` | `/map/vulnerable-households.geojson` | แผนที่สาธารณะเดิม | GeoJSON สำหรับ pin/heatmap (เฉพาะที่อนุมัติแล้ว + ตัดข้อมูลอ่อนไหวออก) |

---

## 3. `POST /households/sync`

รับจากแอปตอนมีสัญญาณ อาจมีได้ทั้งครัวเรือนใหม่และครัวเรือนที่เคย sync ไปแล้วแต่มี
การแก้ไขเพิ่ม (offline edit) — ฝั่ง backend ต้อง **upsert ด้วย `householdUuid`**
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
      "photos": [{ "assetId": "<base64 หรือ pre-signed upload id>", "caption": "", "takenAt": "2026-12-06T08:00:00.000Z" }],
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
          "evacNeeds": { "types": ["ต้องพกยาประจำตัวติดตัว"], "medicationNote": "...", "otherNote": "" },
          "mood": { "category": "normal", "consentGiven": true, "assessedAt": "2026-12-06T08:10:00.000Z" },
          "healthDataConsent": true
        }
      ],
      "review": { "status": "submitted", "reviewedBy": null, "reviewedAt": null, "rejectReason": null, "sectionStatus": {} },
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

> **รูปภาพ:** ฟิลด์ `photos[].assetId` ฝั่งแอปตอนออฟไลน์เป็น local blob URL เท่านั้น
> ก่อน sync แอปต้องแปลงเป็น base64 หรือใช้ pre-signed upload URL (ถ้า backend
> รองรับ) แล้วแทนที่ด้วย URL จริงบน object storage ก่อนส่งเข้ามาที่ endpoint นี้ —
> รายละเอียด flow นี้ (`GET /uploads/presign` เป็นต้น) ให้ทีม backend ออกแบบตาม
> object storage ที่แพลตฟอร์มเดิมใช้อยู่แล้ว

### ตรรกะฝั่ง backend (upsert)

1. หา document ใน `households` ด้วย `householdUuid`
2. **ไม่พบ** → insert ใหม่ + generate `displayCode` (เช่น `STK-2026-00042`, running
   per อำเภอ/ปี ตามรูปแบบที่แพลตฟอร์มเดิมใช้) + set `syncMeta.syncedAt = now()`
3. **พบแล้ว** → เทียบ `syncMeta.lastModifiedAt` ที่ส่งมา กับที่เก็บไว้
   - ถ้าใหม่กว่า → merge เฉพาะฟิลด์ที่เปลี่ยน, เขียน `household_audit_log` 1
     entry ต่อฟิลด์ที่เปลี่ยน (field path, old value, new value, changedBy,
     source=`survey_app_offline`)
   - ถ้าเก่ากว่าหรือเท่ากัน → ข้าม ไม่เขียนทับ (กัน offline device เก่าทับข้อมูล
     ที่ สสจ. แก้ไปแล้วหลัง sync รอบก่อน)
4. **ห้าม sync ทับข้อมูลที่ `review.status` เป็น `approved` หรือ `rejected` แล้ว**
   จากฝั่งแอปสำรวจ — ครัวเรือนที่ผ่านการตรวจสอบแล้วแก้ไขได้เฉพาะผ่าน endpoint
   ของฝั่ง สสจ. เท่านั้น (ป้องกันข้อมูลที่อนุมัติแล้วเปลี่ยนโดยไม่มีการตรวจซ้ำ)

### Response

```json
{
  "results": [
    { "householdUuid": "b3b1b8d2-....", "status": "created", "displayCode": "STK-2026-00042" },
    { "householdUuid": "c91a....", "status": "updated", "displayCode": "STK-2026-00017" },
    { "householdUuid": "d02f....", "status": "skipped_stale" }
  ]
}
```

`status` ที่เป็นไปได้: `created` · `updated` · `skipped_stale` · `rejected_locked` (กรณี #4 ด้านบน) · `error` (พร้อม `message`)

---

## 4. `GET /households`

Query params: `status` (`submitted|pending_review|approved|rejected`), `riskLevel`,
`updatedSince` (ISO timestamp, สำหรับหน้า ApproveList), `bbox` (สำหรับดึงเฉพาะ
พื้นที่ที่แสดงบนแผนที่ปัจจุบัน)

Response: array ของ household object เดียวกับ schema ใน §3 — ฝั่งแอปใช้ query นี้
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
สมาชิกทุกคน) — ฝั่งแอปมี guard นี้อยู่แล้วแต่ backend ต้องเช็คซ้ำ เพราะ client เชื่อ
ไม่ได้ 100%

---

## 6. Auth & สิทธิ์

ใช้ auth/session mechanism เดิมของแพลตฟอร์ม (ไม่ได้ออกแบบใหม่ในเอกสารนี้ เพราะ
ไม่ทราบรายละเอียด auth เดิม) — สิ่งที่ endpoint ชุดนี้ต้องการจากระบบ auth เดิม:

- **บทบาทใหม่ 2 แบบ** (หรือ map เข้ากับ role เดิมที่มีอยู่): `surveyor` (อสม. — เข้าถึง
  ได้แค่ `POST /sync` และ `GET /households` เฉพาะที่ตัวเอง sync เอง) และ
  `reviewer` (สสจ. — เข้าถึง endpoint อนุมัติ/ตีกลับ และเห็นข้อมูลเต็มทุกครัวเรือน)
- **endpoint แผนที่สาธารณะ** (`/map/...geojson`, §7) **ไม่ต้อง login** แต่ต้องกรอง
  ฟิลด์อ่อนไหวออกตามที่ระบุด้านล่าง

---

## 7. `GET /map/vulnerable-households.geojson`

Endpoint นี้คือจุดเชื่อมกับแผนที่สาธารณะที่มีอยู่แล้วบน sukhothaicare.in.th
(Leaflet + OpenStreetMap tiles) — ตอบกลับเป็น GeoJSON `FeatureCollection` ที่
แผนที่เดิมนำไป plot เป็น pin หรือ heatmap layer ได้ทันที

```json
{
  "type": "FeatureCollection",
  "features": [
    {
      "type": "Feature",
      "geometry": { "type": "Point", "coordinates": [99.8265, 17.0068] },
      "properties": {
        "displayCode": "STK-2026-00042",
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
2. **ตัดข้อมูลระบุตัวตนออกทั้งหมด** จาก properties — ห้ามมี ชื่อ, เบอร์โทร, LINE ID,
   รายละเอียดสุขภาพจิต, ที่อยู่แบบละเอียด ส่งออกทาง endpoint สาธารณะนี้เด็ดขาด
   มีแค่ `displayCode` / จำนวนสมาชิก / ระดับความเสี่ยงสูงสุด / query มาจาก MongoDB
   aggregation (`$unwind` + `$group`) ไม่ใช่ field ที่เก็บซ้ำไว้
3. ถ้าต้องการ heatmap ความหนาแน่น (ตามที่ตกลงกัน "ครัวเรือน (1 หมุด) ⟶
   ผู้เปราะบางหลายคน") ให้ frontend ของแผนที่เดิมคำนวณ heatmap จาก `memberCount`
   ต่อจุดที่ endpoint นี้ส่งไป ไม่ต้องสร้าง endpoint แยกสำหรับ heatmap

Endpoint แบบเดียวกันแต่ **ต้อง login เป็น reviewer** (`GET /households` ปกติ
ตาม §4) จะได้ข้อมูลเต็มสำหรับหน้าตรวจสอบภายใน — endpoint สาธารณะกับ endpoint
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

`source` เป็นหนึ่งใน `survey_app_offline` | `review_portal` | `admin_correction`
— ให้ backend เขียน entry ใหม่เสมอ ห้าม update entry เดิม (append-only ตามที่
ตกลงกัน เพื่อ track การเปลี่ยนแปลงได้ครบ)

---

## 9. Error format (ทุก endpoint)

```json
{ "error": { "code": "VALIDATION_ERROR", "message": "location.lat is required", "field": "location.lat" } }
```

HTTP status ที่แนะนำ: `400` validation, `401` ไม่ได้ login, `403` role ไม่มีสิทธิ์,
`404` ไม่พบ household, `409` section ยังไม่ครบตาม §5, `500` unexpected

---

## 10. สิ่งที่ backend ต้องตัดสินใจเพิ่ม (ไม่ได้ฟิกซ์ในเอกสารนี้)

1. **รูปแบบ `displayCode`** — เลขรันต่ออำเภอ/ปี หรือรูปแบบอื่นที่ตรงกับเลขที่
   แพลตฟอร์มเดิมใช้อ้างอิงครัวเรือนอยู่แล้ว (ถ้ามี)
2. **Object storage สำหรับรูปถ่าย** — ใช้ของเดิมที่แพลตฟอร์มมีอยู่ หรือ provider
   ใหม่ รวมถึง pre-signed upload flow
3. **Auth role mapping** — `surveyor`/`reviewer` ผูกกับระบบ login เดิมอย่างไร
   (เพิ่ม role ใหม่ในตารางผู้ใช้เดิม หรือระบบสิทธิ์แยก)
4. **Rate limit / batch size cap** ของ `POST /sync` สำหรับอุปกรณ์ที่ออฟไลน์นาน
   แล้ว sync ย้อนหลังจำนวนมากพร้อมกัน
