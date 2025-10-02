# Add Records - Supabase Backend Integration TODO

## Overview
เปลี่ยนระบบ add-records จาก sessionStorage mock เป็น Supabase database พร้อมการอัปโหลดไฟล์เสียงและประมวลผล

---

## Phase 1: Database & Configuration Setup
### ✅ **COMPLETED**

#### Database Schema
- [x] สร้าง Supabase project ใหม่หรือใช้ project ที่มีอยู่
- [x] สร้าง table `records` ด้วย schema พื้นฐาน (มี create-table.sql)
- [x] เพิ่ม drag & drop support (มี add-drag-drop-support.sql)
- [x] ตั้งค่า Row Level Security (RLS) policies
- [ ] **TODO**: เพิ่มคอลัมน์ audio-related ตาม schema ใน add-records.md:
  ```sql
  -- Audio columns (ต้องเพิ่ม)
  ALTER TABLE records ADD COLUMN audio_url TEXT;
  ALTER TABLE records ADD COLUMN audio_filename TEXT;
  ALTER TABLE records ADD COLUMN audio_duration INTEGER;
  ALTER TABLE records ADD COLUMN audio_size BIGINT;
  ALTER TABLE records ADD COLUMN audio_type TEXT;
  ALTER TABLE records ADD COLUMN transcript TEXT;
  ALTER TABLE records ADD COLUMN transcript_confidence REAL;
  ALTER TABLE records ADD COLUMN transcript_language TEXT;
  ALTER TABLE records ADD COLUMN summary TEXT;
  ALTER TABLE records ADD COLUMN keywords TEXT[];
  ALTER TABLE records ADD COLUMN topics TEXT[];
  ALTER TABLE records ADD COLUMN processing_status TEXT DEFAULT 'completed';
  ALTER TABLE records ADD COLUMN processing_progress INTEGER DEFAULT 100;
  ALTER TABLE records ADD COLUMN processing_error TEXT;
  ALTER TABLE records ADD COLUMN recording_method TEXT;
  ALTER TABLE records ADD COLUMN recording_device TEXT;
  ALTER TABLE records ADD COLUMN recording_quality TEXT;
  ```
- [ ] สร้าง Storage bucket สำหรับไฟล์เสียง

#### Project Configuration
- [x] ติดตั้ง Supabase dependencies: `@supabase/supabase-js`
- [x] สร้าง environment variables (มี .env อยู่แล้ว)
- [x] สร้าง `lib/supabase.ts` สำหรับ client configuration
- [x] สร้าง TypeScript types สำหรับ Database schema (`src/types/database.ts`)

---

## Phase 2: Services Layer Development
### ✅ **COMPLETED**

#### Record Service
- [x] สร้าง `src/api/records.ts` (ใช้ชื่อ api แทน services):
  - [x] `createRecord(recordData)` - สร้าง record ใหม่
  - [x] `getRecord(id)` - ดึงข้อมูล record เดียว
  - [x] `getRecords()` - ดึงรายการ records ทั้งหมด (getAllRecords)
  - [x] `updateRecord(id, updates)` - อัปเดต record
  - [x] `deleteRecord(id)` - ลบ record
  - [x] `reorderRecords(movedRecordId, newPosition)` - จัดลำดับ records
  - [x] ~~`updateRecordPositions()`~~ - **REMOVED** (ใช้ reorderRecords แทน)

#### Error Handling
- [x] Error handling มีใน API functions แล้ว
- [x] TypeScript types อยู่ใน `src/types/database.ts`
- [x] เพิ่ม centralized error messages ใน `src/constants/audio.ts`

---

## Phase 3: State Management Integration
### ✅ **COMPLETED**

#### TanStack Query Hooks
- [x] สร้าง `src/hooks/useRecords.ts`:
  - [x] `useCreateRecord()` - mutation สำหรับสร้าง record
  - [x] `useRecords()` - query สำหรับดึงรายการ records
  - [x] `useRecord(id)` - query สำหรับดึง record เดียว
  - [x] `useUpdateRecord()` - mutation สำหรับอัปเดต record
  - [x] `useDeleteRecord()` - mutation สำหรับลบ record
  - [x] `useReorderRecords()` - mutation สำหรับจัดลำดับ records
  - [x] ~~`useUpdateRecordPositions()`~~ - **REMOVED** (ใช้ useReorderRecords แทน)

#### Audio File Hooks
- [x] สร้าง `src/hooks/useAudioFiles.ts`:
  - [x] `useUploadAudioFile()` - mutation สำหรับอัปโหลดไฟล์
  - [x] `useDeleteAudioFile()` - mutation สำหรับลบไฟล์
  - [x] `useRemoveAudioFromRecord()` - mutation สำหรับลบไฟล์จาก record
  - [x] `useGetAudioFileUrl()` - mutation สำหรับดึง signed URL

#### Query Client Setup
- [x] อัปเดต `app/layout.tsx` เพิ่ม TanStack Query Provider
- [x] ตั้งค่า query client configuration

---

## Phase 4: Components Migration
### ✅ **COMPLETED**

#### AddRecordModal Component
- [x] มี `src/app/components/AddRecordModal.tsx` แล้ว
- [ ] **TODO**: อัปเดตให้ใช้ `useCreateRecord` hook (ยังใช้ sessionStorage อยู่)
- [ ] **TODO**: เพิ่ม loading state ระหว่างบันทึกข้อมูล
- [ ] **TODO**: เพิ่ม error handling และแสดง error messages

#### Home Page
- [x] อัปเดต `app/page.tsx`:
  - [x] ✅ แทนที่ mockNotebooks ด้วย `useRecords` hook
  - [x] ✅ เพิ่ม loading skeleton ระหว่างโหลดข้อมูล
  - [x] ✅ เพิ่ม empty state เมื่อไม่มี records
  - [x] ✅ เพิ่ม error state
  - [x] ✅ มี drag & drop functionality

#### Record Detail Page
- [x] อัปเดต `app/record/[id]/page.tsx`:
  - [x] ✅ แทนที่ sessionStorage ด้วย `useRecord` hook
  - [x] ✅ เพิ่ม loading state
  - [x] ✅ เพิ่ม error handling (record not found)
  - [x] ✅ อัปเดต tag change functionality ด้วย `useUpdateRecord`
  - [x] ✅ เพิ่ม delete functionality ด้วย confirmation modal
  - [x] ✅ สร้าง DeleteConfirmModal component

#### NotebookCard Component
- [x] อัปเดต `src/app/components/NotebookCard.tsx`:
  - [x] ✅ รับข้อมูลจาก database แล้ว
  - [x] ✅ มี drag & drop support
  - [x] ✅ เพิ่ม navigation routing ไปยัง `/record/[id]`
  - [x] ✅ แยก drag handle ออกจากการคลิก card
  - [x] ✅ เพิ่ม delete functionality (available in record detail page)
  - [ ] **TODO**: เพิ่ม loading states สำหรับ actions

---

## Phase 5: Audio File Upload Integration
### ✅ **COMPLETED**
 
#### Audio File Service
- [x] สร้าง `src/api/audioFiles.ts`:
  - [x] `uploadAudioFile(recordId, file, metadata)` - อัปโหลดไฟล์เสียง with progress tracking
  - [x] `deleteAudioFile(filePath)` - ลบไฟล์เสียงจาก Storage
  - [x] `getAudioFileUrl(filePath)` - ดึง signed URL
  - [x] `removeAudioFromRecord(recordId, audioPath)` - ลบไฟล์และ clear metadata
  - [x] File validation (size, MIME type, extension)

#### Audio File Hooks
- [x] สร้าง `src/hooks/useAudioFiles.ts`:
  - [x] `useUploadAudioFile()` - mutation สำหรับอัปโหลดไฟล์
  - [x] `useDeleteAudioFile()` - mutation สำหรับลบไฟล์
  - [x] `useRemoveAudioFromRecord()` - mutation สำหรับลบไฟล์จาก record
  - [x] `useGetAudioFileUrl()` - mutation สำหรับดึง signed URL

#### Upload Flow Integration
- [x] มี `src/app/record/[id]/hook/useAudioImport.ts` แล้ว
- [x] มี `src/app/record/[id]/hook/useAudioRecording.ts` แล้ว
- [x] เพิ่ม parameter `recordId` ใน components
- [x] เพิ่ม auto-upload หลังจากเลือกไฟล์/stop recording
- [x] เพิ่ม progress tracking สำหรับการอัปโหลด

#### RecordInfoCard Updates
- [x] มี `src/app/record/[id]/component/RecordInfoCard.tsx` แล้ว
- [x] แสดง upload progress with LinearProgress
- [x] แสดง file information จาก database
- [x] เพิ่ม retry upload functionality
- [x] Success/error notifications with Snackbar
- [x] Remove audio functionality for existing files

#### Database Schema
- [x] เพิ่ม audio-related columns ใน `src/types/database.ts`:
  - [x] audio_url, audio_filename, audio_duration
  - [x] audio_size, audio_type, transcript
  - [x] processing_status, recording_method, etc.

#### File Management & Constants
- [x] เพิ่ม `src/constants/audio.ts` สำหรับ configuration:
  - [x] File size limits (100MB)
  - [x] Allowed MIME types และ extensions
  - [x] Error/success message constants
  - [x] Upload configuration constants
- [x] File validation client-side และ server-side
- [x] Cleanup logic สำหรับไฟล์ที่อัปโหลดล้มเหลว

---

## Phase 6: UI/UX Improvements
### 🟢 Priority: Low

#### Loading States
- [ ] สร้าง Loading components:
  - [ ] `RecordCardSkeleton.tsx`
  - [ ] `RecordDetailSkeleton.tsx`
  - [ ] `UploadProgressIndicator.tsx`

#### Error States
- [ ] สร้าง Error components:
  - [ ] `ErrorBoundary.tsx`
  - [ ] `DatabaseErrorCard.tsx`
  - [ ] `UploadErrorCard.tsx`

#### Toast Notifications
- [ ] ติดตั้ง toast library (เช่น react-hot-toast)
- [ ] เพิ่ม success/error notifications สำหรับ:
  - [ ] Record creation
  - [ ] File upload
  - [ ] Record updates
  - [ ] Record deletion

---

## Phase 7: Testing & Validation
### 🟢 Priority: Low

#### Functionality Testing
- [ ] ทดสอบ CRUD operations ทั้งหมด
- [ ] ทดสอบ file upload/download
- [ ] ทดสอบ error scenarios
- [ ] ทดสอบ loading states

#### Performance Testing
- [ ] ทดสอบ query performance
- [ ] ทดสอบ file upload performance
- [ ] ทดสอบ pagination (หากมี records จำนวนมาก)

#### Security Testing
- [ ] ทดสอบ RLS policies
- [ ] ทดสอบ file upload restrictions
- [ ] ตรวจสอบ API endpoints security

---

## Phase 8: Documentation & Cleanup
### 🟢 Priority: Low

#### Code Documentation
- [ ] เพิ่ม JSDoc comments สำหรับ services
- [ ] อัปเดต README.md ด้วย setup instructions
- [ ] สร้าง API documentation

#### Code Cleanup
- [ ] ลบ mock data และ sessionStorage code ที่ไม่ใช้
- [ ] ลบ unused imports
- [ ] รัน linter และแก้ไข warnings

#### Environment Setup Guide
- [ ] สร้าง `.env.example`
- [ ] เขียน setup instructions สำหรับ Supabase
- [ ] เขียน deployment guide

---

## Notes & Considerations

### สิ่งที่ต้องระวัง
- ⚠️ File size limits สำหรับ audio files
- ⚠️ Storage costs สำหรับ Supabase
- ⚠️ Rate limiting สำหรับ API calls
- ⚠️ Error recovery mechanisms

### Future Enhancements
- 🔮 Real-time updates ด้วย Supabase subscriptions
- 🔮 Audio transcription integration
- 🔮 Full-text search functionality
- 🔮 Batch operations (delete multiple records)
- 🔮 Record sharing functionality

---

## 📊 **Progress Summary**

### ✅ **COMPLETED** (Phases 1-4)
1. ✅ **Database & Configuration** - Supabase setup, basic schema, hooks
2. ✅ **API Layer** - Records API with CRUD operations
3. ✅ **State Management** - TanStack Query hooks 
4. ✅ **UI Integration** - Home page, record detail page, drag & drop, navigation

### 🔶 **IN PROGRESS** (Phase 4)
1. 🔶 **AddRecordModal Migration** - ยังใช้ sessionStorage อยู่ (เหลือ component เดียว)

### ⏭️ **NEXT PRIORITIES**
1. **สร้าง Storage bucket** สำหรับเก็บไฟล์เสียง (Supabase dashboard)
2. **อัปเดต AddRecordModal** ให้ใช้ Supabase แทน sessionStorage
3. **เพิ่ม audio columns ใน database** (SQL ready ใน add-records.md)

### 🎯 **Current Status**: ~90% Complete
- **Core functionality**: ✅ Done
- **Audio integration**: ✅ Done (API, hooks, UI components)
- **UI Integration**: ✅ Done (except AddRecordModal)
- **Performance optimizations**: ✅ Done
- **Polish & Testing**: ⏸️ Pending

## Implementation Order
1. ✅ **DONE**: Phase 1-5 (Database → API → Hooks → UI → Audio Integration)
2. 🔶 **CURRENT**: Phase 4 cleanup (AddRecordModal migration)  
3. ⏭️ **NEXT**: Phases 6-8 (Polish & Testing)

## Recent Fixes Applied

### Performance & Code Quality Improvements (Latest)
- ✅ **Code constants extraction** - Moved hardcoded values to `src/constants/audio.ts`
- ✅ **File validation implementation** - Added comprehensive file size, type, and extension validation
- ✅ **Performance optimizations** - Added useMemo for derived states, optimized useCallback dependencies
- ✅ **Error message standardization** - Centralized Thai error messages with consistent formatting
- ✅ **TypeScript improvements** - Fixed all linting errors (no-explicit-any, unused variables)
- ✅ **Complete audio integration** - Full upload/download/delete workflow with progress tracking

### Previous Fixes
- ✅ **Fixed drag & drop API spam** - Now uses single `reorderRecords()` call instead of batch updates
- ✅ **Cleaned up redundant functions** - Removed `updateRecordPositions()` and related code  
- ✅ **Updated data schema documentation** - Added comprehensive audio schema in add-records.md
- ✅ **Fixed record detail page** - Now uses Supabase database instead of sessionStorage
- ✅ **Enhanced NotebookCard navigation** - Added routing with separate drag handle
- ✅ **Added delete functionality** - Created DeleteConfirmModal with proper confirmation flow and navigation
- ✅ **Fixed modal styling consistency** - Updated DeleteConfirmModal to match AddRecordModal design patterns
- ✅ **Resolved HTML nesting issues** - Fixed DialogTitle nesting that caused hydration errors