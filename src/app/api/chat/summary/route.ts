import { NextRequest, NextResponse } from "next/server";
import { openai, OPENAI_MODELS } from "@/lib/openai";
import { SYSTEM_PROMPTS } from "@/constants/chat";
import { supabaseAdmin } from "@/lib/supabase";
import { createHash } from "crypto";

export async function POST(request: NextRequest) {
  try {
    if (!openai) {
      return NextResponse.json(
        { error: "OpenAI not configured" },
        { status: 500 }
      );
    }
    const { transcript, recordId, forceRefresh = false } = await request.json();

    if (!transcript || typeof transcript !== "string") {
      return NextResponse.json(
        { error: "Transcript is required" },
        { status: 400 }
      );
    }

    if (!recordId || typeof recordId !== "string") {
      return NextResponse.json(
        { error: "Record ID is required" },
        { status: 400 }
      );
    }

    // Create hash of transcript to check if it's changed
    const transcriptHash = createHash('sha256').update(transcript.trim()).digest('hex');

    // Check if summary already exists in database
    const { data: existingSummary } = await supabaseAdmin
      .from('chat_summaries')
      .select('*')
      .eq('record_id', recordId)
      .single();

    // If summary exists and transcript hasn't changed, return cached version (unless forceRefresh is true)
    if (existingSummary && existingSummary.transcript_hash === transcriptHash && !forceRefresh) {
      return NextResponse.json({
        summary: existingSummary.summary,
        suggested_questions: existingSummary.suggested_questions
      });
    }

    const prompt = `${SYSTEM_PROMPTS.SUMMARY_GENERATOR}

เนื้อหา:
"""
${transcript}
"""

สำคัญ: ตอบเป็น JSON เท่านั้น ไม่ต้องมีข้อความอื่น`;

    const completion = await openai.chat.completions.create({
      model: OPENAI_MODELS.CHAT,
      messages: [
        {
          role: "user",
          content: prompt,
        },
      ],
      max_tokens: 2000,
      temperature: 0.3,
    });

    let responseContent = completion.choices[0]?.message?.content || "";

    // Remove markdown code block wrapper if present
    if (responseContent.startsWith('```json') || responseContent.startsWith('```')) {
      responseContent = responseContent.replace(/^```(?:json)?\n?/, '').replace(/\n?```$/, '');
    }

    let summaryResult;
    try {
      summaryResult = JSON.parse(responseContent);
    } catch (error) {
      // Log the parsing error and raw content for debugging
      console.error('JSON parsing error:', error);
      console.error('Raw content that failed to parse:', responseContent);
      
      // Fallback if JSON parsing fails
      summaryResult = {
        summary: "ไม่สามารถสรุปเนื้อหาได้ในขณะนี้",
        suggested_questions: [
          { question: "สรุปเนื้อหาหลักให้ฟังหน่อย", category: "summary", order: 1 },
          { question: "มีประเด็นที่น่าสนใจอะไรบ้าง", category: "analysis", order: 2 },
          { question: "อธิบายรายละเอียดเพิ่มเติม", category: "details", order: 3 },
        ],
      };
    }

    // Save or update summary in database
    const summaryData = {
      record_id: recordId,
      transcript_hash: transcriptHash,
      summary: summaryResult.summary,
      suggested_questions: summaryResult.suggested_questions,
      updated_at: new Date().toISOString()
    };

    if (existingSummary) {
      // Update existing summary
      const { error: updateError } = await supabaseAdmin
        .from('chat_summaries')
        .update(summaryData)
        .eq('record_id', recordId);
      
      if (updateError) {
        console.error('Failed to update summary:', updateError);
      }
    } else {
      // Insert new summary
      const { error: insertError } = await supabaseAdmin
        .from('chat_summaries')
        .insert([summaryData]);
      
      if (insertError) {
        console.error('Failed to save summary:', insertError);
      }
    }

    return NextResponse.json(summaryResult);
  } catch (error) {
    console.error("Error generating summary and questions:", error);

    return NextResponse.json(
      { error: "Failed to generate summary and questions" },
      { status: 500 }
    );
  }
}
