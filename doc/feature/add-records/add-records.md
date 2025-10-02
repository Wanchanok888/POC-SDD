# Add Records Feature

## คำอธิบาย

ฟีเจอร์เพิ่มเรคคอร์ดใหม่เป็นหัวใจสำคัญของแอปพลิเคชัน ช่วยให้ผู้ใช้สามารถสร้างเรคคอร์ดเสียงใหม่ได้สองวิธี:
1. **อัปโหลดไฟล์เสียง** - ผู้ใช้สามารถเลือกไฟล์เสียงจากอุปกรณ์เพื่ออัปโหลด
2. **บันทึกเสียงสด** - ผู้ใช้สามารถบันทึกเสียงผ่านไมโครโฟนได้โดยตรง

เมื่อมีเรคคอร์ดใหม่แล้ว ระบบจะดำเนินการประมวลผลอัตโนมัติ เพื่อแปลงเสียงเป็นข้อความ และสรุปเนื้อหาให้ผู้ใช้

## Flow

### 1. เริ่มต้นการเพิ่มเรคคอร์ด
- ผู้ใช้คลิกปุ่ม "เพิ่มเรคคอร์ด" หรือ "Add Record"
- ระบบแสดงหน้าต่างหรือหน้าเพจสำหรับเลือกวิธีการเพิ่ม

### 2. เลือกวิธีการ
**วิธีที่ 1: อัปโหลดไฟล์**
- ผู้ใช้คลิก "อัปโหลดไฟล์"
- เปิด File Picker เพื่อเลือกไฟล์เสียง (mp3, wav, m4a, etc.)
- ตรวจสอบไฟล์ (ขนาด, รูปแบบ)
- แสดง Preview ข้อมูลไฟล์

**วิธีที่ 2: บันทึกเสียงสด**
- ผู้ใช้คลิก "บันทึกเสียง"
- ขอสิทธิ์การใช้ไมโครโฟน
- แสดง Recording Interface (ปุ่ม Start/Stop/Pause)
- แสดงระดับเสียงและเวลาที่บันทึก

### 3. การประมวลผลหลังการเพิ่ม
- อัปโหลดไฟล์ไปยังเซิร์ฟเวอร์
- แสดงความคืบหน้าการอัปโหลด
- ดำเนินการ Speech-to-Text
- สรุปเนื้อหาด้วย LLM
- บันทึกข้อมูลลงฐานข้อมูล
- แสดงผลลัพธ์เสร็จสิ้น

### 4. หลังการประมวลผลเสร็จ
- นำผู้ใช้กลับไปยังหน้ารายการหลัก
- แสดงเรคคอร์ดใหม่ในรายการ
- ส่งการแจ้งเตือนความสำเร็จ

## Function

### Core Functions

#### `uploadAudioFile(file: File)`
- รับไฟล์เสียงจาก File Input
- ตรวจสอบประเภทไฟล์และขนาด
- อัปโหลดไฟล์พร้อมแสดง Progress
- ส่งคืน URL หรือ ID ของไฟล์ที่อัปโหลดแล้ว

#### `startRecording()`
- ขอสิทธิ์การใช้ไมโครโฟน
- เริ่มต้นการบันทึกเสียง
- ตั้งค่า MediaRecorder API
- เริ่มนับเวลาการบันทึก

#### `stopRecording()`
- หยุดการบันทึก
- รวบรวม Audio Chunks
- สร้าง Blob ของไฟล์เสียง
- เตรียมไฟล์สำหรับอัปโหลด

#### `processAudioRecord(audioData)`
- รับข้อมูลเสียง (ไฟล์หรือ Blob)
- เรียก Speech-to-Text API
- เรียก Text Summarization API
- บันทึกข้อมูลลง Database
- ส่งคืนผลลัพธ์การประมวลผล

### Helper Functions

#### `validateAudioFile(file: File)`
- ตรวจสอบประเภทไฟล์เสียงที่รองรับ
- ตรวจสอบขนาดไฟล์ (ไม่เกินลิมิต)
- ตรวจสอบคุณภาพไฟล์พื้นฐาน
- ส่งคืน validation result

#### `formatDuration(seconds: number)`
- แปลงเวลาเป็นรูปแบบ MM:SS หรือ HH:MM:SS
- ใช้สำหรับแสดงระยะเวลาของการบันทึก

#### `generateAudioPreview(audioBlob)`
- สร้าง URL สำหรับเล่นไฟล์เสียงตัวอย่าง
- ใช้สำหรับ Preview ก่อนบันทึก

#### `showUploadProgress(progress: number)`
- แสดง Progress Bar ระหว่างอัปโหลด
- อัปเดตสถานะการอัปโหลด
- จัดการ Error หากอัปโหลดไม่สำเร็จ

### State Management Functions

#### `useRecordingState()`
- จัดการ State ของการบันทึกเสียง
- เก็บสถานะ: idle, recording, processing, completed
- จัดการ Recording Timer และ Audio Level

#### `useUploadState()`
- จัดการ State ของการอัปโหลด
- เก็บสถานะความคืบหน้า
- จัดการ Error Handling

### API Integration Functions

#### `speechToTextAPI(audioFile)`
- เรียก API สำหรับแปลงเสียงเป็นข้อความ
- จัดการ Response และ Error
- ส่งคืนข้อความที่แปลงได้

#### `textSummarizationAPI(text: string)`
- เรียก LLM API สำหรับสรุปข้อความ
- ตั้งค่า Prompt สำหรับการสรุป
- ส่งคืนบทสรุปที่ได้

#### `saveRecordToDB(recordData)`
- บันทึกข้อมูลเรคคอร์ดลงฐานข้อมูล
- เก็บข้อมูล: ไฟล์ต้นฉบับ, ข้อความ, บทสรุป, metadata
- ส่งคืน ID ของเรคคอร์ดที่สร้างใหม่

## Data Schema

### Extended Record Schema for Audio Features

```typescript
export interface AudioRecord extends Record {
  // Audio file information
  audio_url?: string                    // URL ของไฟล์เสียงใน storage
  audio_filename?: string               // ชื่อไฟล์เสียงต้นฉบับ
  audio_duration?: number               // ระยะเวลาของไฟล์เสียง (วินาที)
  audio_size?: number                   // ขนาดไฟล์เสียง (bytes)
  audio_type?: string                   // ประเภทไฟล์เสียง (mp3, wav, m4a)
  
  // Speech-to-Text results
  transcript?: string                   // ข้อความที่แปลงจากเสียง
  transcript_confidence?: number        // ความมั่นใจของการแปลง (0-1)
  transcript_language?: string          // ภาษาที่ตรวจพบ
  
  // AI Summarization
  summary?: string                      // บทสรุปจาก LLM
  keywords?: string[]                   // คำสำคัญที่สกัดได้
  topics?: string[]                     // หัวข้อที่เกี่ยวข้อง
  
  // Processing status
  processing_status?: 'uploading' | 'processing' | 'transcribing' | 'summarizing' | 'completed' | 'error'
  processing_progress?: number          // ความคืบหน้าการประมวลผล (0-100)
  processing_error?: string             // ข้อผิดพลาดในการประมวลผล
  
  // Recording metadata
  recording_method?: 'upload' | 'live_recording'  // วิธีการได้มาซึ่งไฟล์เสียง
  recording_device?: string             // อุปกรณ์ที่ใช้บันทึก
  recording_quality?: string            // คุณภาพการบันทึก
}
```

### Database Table Schema Updates

```sql
-- เพิ่มคอลัมน์สำหรับ Audio Records
ALTER TABLE records ADD COLUMN audio_url TEXT;
ALTER TABLE records ADD COLUMN audio_filename TEXT;
ALTER TABLE records ADD COLUMN audio_duration INTEGER;
ALTER TABLE records ADD COLUMN audio_size BIGINT;
ALTER TABLE records ADD COLUMN audio_type TEXT;

-- เพิ่มคอลัมน์สำหรับ Transcription
ALTER TABLE records ADD COLUMN transcript TEXT;
ALTER TABLE records ADD COLUMN transcript_confidence REAL;
ALTER TABLE records ADD COLUMN transcript_language TEXT;

-- เพิ่มคอลัมน์สำหรับ AI Processing
ALTER TABLE records ADD COLUMN summary TEXT;
ALTER TABLE records ADD COLUMN keywords TEXT[]; -- PostgreSQL array
ALTER TABLE records ADD COLUMN topics TEXT[];   -- PostgreSQL array

-- เพิ่มคอลัมน์สำหรับ Processing Status
ALTER TABLE records ADD COLUMN processing_status TEXT DEFAULT 'completed';
ALTER TABLE records ADD COLUMN processing_progress INTEGER DEFAULT 100;
ALTER TABLE records ADD COLUMN processing_error TEXT;

-- เพิ่มคอลัมน์สำหรับ Recording Metadata
ALTER TABLE records ADD COLUMN recording_method TEXT;
ALTER TABLE records ADD COLUMN recording_device TEXT;
ALTER TABLE records ADD COLUMN recording_quality TEXT;

-- เพิ่ม Index สำหรับการค้นหา
CREATE INDEX idx_records_processing_status ON records(processing_status);
CREATE INDEX idx_records_transcript ON records USING gin(to_tsvector('thai', transcript));
CREATE INDEX idx_records_summary ON records USING gin(to_tsvector('thai', summary));
```

### TypeScript Type Definitions

```typescript
export type ProcessingStatus = 
  | 'uploading' 
  | 'processing' 
  | 'transcribing' 
  | 'summarizing' 
  | 'completed' 
  | 'error'

export type RecordingMethod = 'upload' | 'live_recording'

export interface CreateAudioRecordData {
  title: string
  icon: string
  icon_color: string
  tag: RecordTag
  audio_url: string
  audio_filename: string
  audio_duration: number
  audio_size: number
  audio_type: string
  recording_method: RecordingMethod
  recording_device?: string
  recording_quality?: string
}

export interface ProcessingResult {
  transcript: string
  transcript_confidence: number
  transcript_language: string
  summary: string
  keywords: string[]
  topics: string[]
}
```