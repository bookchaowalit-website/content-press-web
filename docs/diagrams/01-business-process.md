# 01 — Business process (As-Is / To-Be)

content-press-web (Press Room, press.bookchaowalit.com) คือเดโมโต๊ะเก็บข่าวที่พูดถึง (clippings) ที่ทำงานในเบราว์เซอร์ล้วน: ผู้เยี่ยมชมเพิ่ม ค้นหา กรองตามสถานะ (Published / Pitch / Archive) และลบพร้อม Undo โดยข้อมูลอยู่ใน `localStorage` ของตัวเอง เริ่มจากตัวอย่าง 2 รายการ ไม่มี backend ที่เก็บข้อมูล

Last reviewed: 2026-11-28 · commit `9769109`

## As-Is (จากโค้ดวันนี้)

```mermaid
flowchart LR
  AUTHOR["owner/AI แก้โค้ด"] --> PR["push / PR"]
  PR --> CI["CI: lint, typecheck, tests, build, security scan (ไม่ deploy)"]
  PR -->|"Vercel Git link deploy บน push main (ตรวจ 2026-11-28; ไม่รอ CI)"| DEPLOY["Vercel production; production = main HEAD 3bbca9c (deploy ผ่าน Vercel Git)"]
  VISITOR["ผู้เยี่ยมชม"] --> PAGE["หน้า / (App shell, client component)"]
  DEPLOY --> PAGE
  PAGE --> LOAD["อ่าน localStorage press-v1 ผ่าน parseItems"]
  LOAD -->|"ไม่มี, JSON อ่านไม่ได้/ไม่ใช่ array, หรือ storage ถูกบล็อก"| SEED["ใช้ตัวอย่าง 2 รายการ"]
  LOAD -->|"array (รายการผิดรูปถูกกรองทิ้ง; ผิดหมดได้รายการว่าง)"| LIST["รายการ clip + จำนวน"]
  SEED --> LIST
  LIST --> ADD["เพิ่ม mention (ต้องมี title; detail ว่าง = No detail added)"]
  LIST --> SEARCH["ค้นหา title/detail/status + กรองสถานะ"]
  LIST --> REMOVE["ลบ + Undo ไม่กี่วินาที"]
  REMOVE --> UNDO["Undo: คืนรายการ"]
  ADD --> SAVE["writeStored: อ่านรายการล่าสุดแล้วเขียนทันที"]
  REMOVE --> SAVE
  SAVE -->|"เขียนไม่สำเร็จ (add/remove): ไม่มีข้อความเตือน"| MEM["รายการอยู่บนหน้าจอเท่านั้น หายหลัง reload"]
  UNDO -->|"เขียนไม่สำเร็จ"| NOTE["แสดงข้อความแดงว่าบันทึกไม่ได้ (เฉพาะเส้นทาง Undo)"]
  SAVE --> LIST
  PAGE -->|error| SENTRY["Sentry (ถ้ามี DSN; beforeSend ลบ request/user/breadcrumbs/extra, เก็บเฉพาะ contexts ของแพลตฟอร์ม, ตัด ?query/#hash ในข้อความ/ชื่อไฟล์/transaction)"]
  CLIENT["MCP client"] --> MCP["POST /api/mcp: list_mentions, get_mention (เฉพาะตัวอย่าง 2 รายการ)"]
```

Sources: `lib/press.ts`, `lib/use-stored-state.ts`, `app/page.tsx`, `app/api/mcp/route.ts`, `lib/sentry.ts`, `.github/workflows/ci.yml`, `README.md`, `PRODUCT.md`

หมายเหตุ: ไม่มี lock ข้ามแท็บ (สองแท็บบันทึกพร้อมกันอาจเสียหนึ่งการบันทึก, `PRODUCT.md` §Known limits). `PRODUCT.md` (2026-10-23) ระบุว่า Vercel Git link ชี้รีโปเก่า ไม่ deploy จาก push main แต่ตรวจ Vercel API 2026-11-28 แล้ว Git link ชี้ repo นี้ production branch `main` และ production = main HEAD 3bbca9c (deploy ผ่าน Vercel Git). MCP ไม่เห็น mention ที่เพิ่มในเบราว์เซอร์

## To-Be

ยังไม่มี To-Be ของตัวผลิตภัณฑ์ แต่มีเป้าหมายด้าน deploy ที่บันทึกไว้ (D9: owner เชื่อม Vercel Git กับรีโปนี้; ทำแล้ว ตรวจ 2026-11-28) (`PRODUCT.md` ระบุเฉพาะสิ่งที่ไม่ทำ และบันทึกข้อจำกัดที่รู้ว่า "frozen 2026-11-20")

## Gap

| ID | As-Is → To-Be | Status | Owner | Evidence |
|---|---|---|---|---|
| G1 | ไม่มี To-Be ของกระบวนการ → owner กำหนดว่าจะเป็น press desk จริง (เก็บข้อมูลฝั่ง server, media kit) หรือคงเป็นเดโม | decide | owner | ไม่มีใน `PRODUCT.md` / `specs/` |
| G2 | push main ไม่ deploy (Vercel Git link ชี้รีโปเก่า) → ผูก Vercel Git | done | owner | `PRODUCT.md` §Live URL and deploy state (D9); Vercel API 2026-11-28: project `bookchaowalit-press-frontend` Git link → `bookchaowalit-website/content-press-web`, production branch `main` |

## Open questions

- ข้อจำกัดหลายแท็บและ Undo เมื่อ storage เต็ม ถูกบันทึกแต่ไม่แก้ (`PRODUCT.md` §Known limits); owner ต้องการให้แก้หรือไม่
