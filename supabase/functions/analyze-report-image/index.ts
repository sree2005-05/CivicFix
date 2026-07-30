import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

const validCategories = [
  'Roads', 'Sanitation', 'Electricity', 'Water Supply',
  'Public Safety', 'Parks', 'Disaster Management', 'Others'
];

const validPriorities = ['Low', 'Medium', 'High', 'Critical'];

const departmentMap: Record<string, string> = {
  Sanitation: "Municipal Sanitation Department",
  Roads: "Roads Department",
  Electricity: "Electricity Department",
  "Water Supply": "Water Supply Department",
  "Public Safety": "Public Safety Department",
  Parks: "Parks & Recreation Department",
  "Disaster Management": "Disaster Management Cell",
  Others: "General Administration",
};

function arrayBufferToBase64(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  let binary = "";
  for (let i = 0; i < bytes.byteLength; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const apiKey = Deno.env.get("GEMINI_API_KEY") || Deno.env.get("ANTIGRAVITY_API_KEY");
    if (!apiKey) {
      throw new Error("Missing GEMINI_API_KEY secret in environment.");
    }

    const body = await req.json();
    const image_url = body?.image_url;
    if (!image_url) {
      throw new Error("Missing image_url in request body");
    }

    console.log("Fetching image from:", image_url);

    // 1. Fetch the image and convert to base64
    const imageResponse = await fetch(image_url);
    if (!imageResponse.ok) {
      throw new Error(`Failed to fetch image (HTTP ${imageResponse.status}): ${image_url}`);
    }
    const contentType = imageResponse.headers.get("content-type") || "image/jpeg";
    const arrayBuffer = await imageResponse.arrayBuffer();
    const base64Image = arrayBufferToBase64(arrayBuffer);

    console.log(`Image fetched. ContentType: ${contentType}, Size: ${arrayBuffer.byteLength} bytes`);

    // 2. Call a current Gemini vision model. Gemini 1.5 Flash was retired,
    // which caused every image-analysis request to fail at the provider.
    const geminiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.6-flash:generateContent?key=${apiKey}`;

    const prompt = `You are a civic issue classifier. Analyze this image and return ONLY a raw JSON object (no markdown, no code blocks, no backticks) with exactly these fields:
{
  "detected_issue": "short name of the issue",
  "title": "concise report title",
  "description": "detailed description of the problem visible in the image",
  "category": "one of: Roads, Sanitation, Electricity, Water Supply, Public Safety, Parks, Disaster Management, Others",
  "priority": "one of: Low, Medium, High, Critical",
  "confidence": 0.95
}

Category guidelines:
- Roads: potholes, cracked roads, broken sidewalks
- Sanitation: garbage, trash, overflowing bins, open sewage
- Electricity: hanging wires, broken streetlights, electrical hazards
- Water Supply: pipe leaks, flooding from burst pipes
- Public Safety: open manholes, structural collapse, fire hazards
- Parks: broken benches, damaged playground equipment
- Disaster Management: flood damage, storm damage
- Others: anything else

Priority guidelines:
- Critical: immediate danger to life (open manhole, live wire, gas leak)
- High: significant damage (large pothole, water leak, damaged road)
- Medium: moderate issue (garbage pile, broken streetlight)
- Low: minor issue (broken bench, graffiti)

Return ONLY the JSON object, nothing else.`;

    console.log("Calling Gemini API...");

    const geminiResponse = await fetch(geminiUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [
          {
            parts: [
              { text: prompt },
              {
                inline_data: {
                  mime_type: contentType,
                  data: base64Image,
                },
              },
            ],
          },
        ],
        generationConfig: {
          responseMimeType: "application/json",
          maxOutputTokens: 1024,
        },
      }),
    });

    const geminiRawText = await geminiResponse.text();
    console.log("Gemini raw response status:", geminiResponse.status);
    console.log("Gemini raw response:", geminiRawText.slice(0, 500));

    if (!geminiResponse.ok) {
      throw new Error(`Gemini API error (${geminiResponse.status}): ${geminiRawText}`);
    }

    const geminiData = JSON.parse(geminiRawText);
    const textResult = geminiData.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!textResult) {
      throw new Error(`Empty/unexpected Gemini response structure: ${JSON.stringify(geminiData).slice(0, 300)}`);
    }

    console.log("Gemini text result:", textResult.slice(0, 300));

    // 3. Parse JSON — strip markdown fences if present
    let aiResult;
    try {
      const cleaned = textResult
        .replace(/```json\s*/gi, '')
        .replace(/```\s*/g, '')
        .trim();
      aiResult = JSON.parse(cleaned);
    } catch (parseErr) {
      throw new Error(`Failed to parse Gemini JSON output: ${textResult.slice(0, 200)}`);
    }

    // 4. Validate and clamp values to allowed enums
    let category: string = aiResult.category || "Others";
    if (!validCategories.includes(category)) {
      console.warn(`Invalid category "${category}", defaulting to "Others"`);
      category = "Others";
    }

    let priority: string = aiResult.priority || "";
    if (!validPriorities.includes(priority)) {
      const issue = (aiResult.detected_issue || "").toLowerCase();
      if (issue.includes("manhole") || issue.includes("gas") || issue.includes("wire") || issue.includes("collapse")) {
        priority = "Critical";
      } else if (issue.includes("pothole") || issue.includes("leak") || issue.includes("damage")) {
        priority = "High";
      } else if (issue.includes("garbage") || issue.includes("trash") || issue.includes("light")) {
        priority = "Medium";
      } else {
        priority = "Medium";
      }
    }

    const department = departmentMap[category] || "General Administration";
    const confidence = typeof aiResult.confidence === 'number'
      ? Math.max(0, Math.min(1, aiResult.confidence))
      : 0.85;

    const result = {
      detected_issue: aiResult.detected_issue || "Civic Issue",
      title: aiResult.title || "Civic Issue Reported",
      description: aiResult.description || "Civic issue detected via image analysis.",
      category,
      priority,
      department,
      confidence,
    };

    console.log("Returning result:", JSON.stringify(result));

    return new Response(JSON.stringify(result), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 200,
    });

  } catch (error) {
    console.error("Edge Function error:", error?.message || error);
    return new Response(
      JSON.stringify({ error: error?.message || "Unknown error" }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 500 }
    );
  }
});
