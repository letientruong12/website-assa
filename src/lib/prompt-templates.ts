import type { PromptTemplate } from "@/types";

export const PROMPT_TEMPLATES: PromptTemplate[] = [
  {
    slug: "seo-blog",
    title: "Viết blog SEO",
    description: "Bài blog tối ưu từ khóa, có heading rõ ràng",
    icon: "FileText",
    fields: [
      { name: "keyword", label: "Từ khóa chính", type: "text", required: true, placeholder: "ví dụ: marketing automation" },
      { name: "tone", label: "Giọng văn", type: "select", required: true, options: [
        { value: "professional", label: "Chuyên nghiệp" },
        { value: "humorous", label: "Hài hước" },
        { value: "friendly", label: "Thân thiện" },
      ]},
      { name: "language", label: "Ngôn ngữ", type: "select", required: true, options: [
        { value: "vi", label: "Tiếng Việt" },
        { value: "en", label: "English" },
      ]},
      { name: "extra", label: "Ghi chú thêm (tùy chọn)", type: "textarea", placeholder: "Đối tượng độc giả, CTA..." },
    ],
  },
  {
    slug: "tiktok-script",
    title: "Kịch bản TikTok",
    description: "Hook + nội dung ngắn gọn theo giây",
    icon: "Video",
    fields: [
      { name: "topic", label: "Chủ đề", type: "text", required: true },
      { name: "tone", label: "Giọng văn", type: "select", required: true, options: [
        { value: "humorous", label: "Hài hước" },
        { value: "professional", label: "Chuyên nghiệp" },
        { value: "dramatic", label: "Kịch tính" },
      ]},
      { name: "language", label: "Ngôn ngữ", type: "select", required: true, options: [
        { value: "vi", label: "Tiếng Việt" },
        { value: "en", label: "English" },
      ]},
      { name: "duration", label: "Độ dài ước lượng", type: "select", options: [
        { value: "30s", label: "~30 giây" },
        { value: "60s", label: "~60 giây" },
      ]},
    ],
  },
  {
    slug: "sales-email",
    title: "Email sale",
    description: "Chuỗi email chào hàng / follow-up",
    icon: "Mail",
    fields: [
      { name: "product", label: "Sản phẩm / dịch vụ", type: "text", required: true },
      { name: "audience", label: "Khách hàng mục tiêu", type: "textarea", required: true },
      { name: "tone", label: "Giọng văn", type: "select", required: true, options: [
        { value: "professional", label: "Chuyên nghiệp" },
        { value: "humorous", label: "Hài hước" },
        { value: "urgent", label: "Tạo cấp bách nhẹ" },
      ]},
      { name: "language", label: "Ngôn ngữ", type: "select", required: true, options: [
        { value: "vi", label: "Tiếng Việt" },
        { value: "en", label: "English" },
      ]},
    ],
  },
];

export function buildSystemPromptForTemplate(slug: string, inputs: Record<string, string>) {
  const t = PROMPT_TEMPLATES.find((p) => p.slug === slug);
  if (!t) return "You are a helpful writing assistant.";
  const lines = Object.entries(inputs)
    .filter(([, v]) => v?.trim())
    .map(([k, v]) => `${k}: ${v}`)
    .join("\n");
  return `Bạn là chuyên gia content. Nhiệm vụ: ${t.description}.
Thông tin đầu vào:
${lines}
Trả lời bằng HTML đơn giản (p, ul, li, strong, h2) — không dùng markdown. Chỉ nội dung, không giải thích quy trình.`;
}
