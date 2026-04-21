import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Check } from "lucide-react";

const features = [
  "Trợ lý tài liệu (upload & chat)",
  "Content Creator + thư viện prompt",
  "100.000 token AI / tháng (có thể chỉnh trong DB)",
  "Thanh toán qua Stripe",
];

export default function PricingPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-16">
      <h1 className="text-3xl font-bold text-center mb-2">Bảng giá</h1>
      <p className="text-center text-muted-foreground mb-12">
        Dùng thử 3 ngày và tối đa 5 lượt hỏi AI — sau đó $10/tháng.
      </p>
      <div className="max-w-md mx-auto">
        <Card className="border-primary">
          <CardHeader>
            <CardTitle>Pro</CardTitle>
            <CardDescription>Đầy đủ hai mũi nhọn: tài liệu + content</CardDescription>
            <p className="text-3xl font-bold pt-2">
              $10<span className="text-base font-normal text-muted-foreground">/tháng</span>
            </p>
          </CardHeader>
          <CardContent className="space-y-2">
            {features.map((f) => (
              <div key={f} className="flex gap-2 text-sm">
                <Check className="size-4 text-primary shrink-0 mt-0.5" />
                {f}
              </div>
            ))}
          </CardContent>
          <CardFooter>
            <Link href="/register" className={cn(buttonVariants({ size: "lg" }), "w-full justify-center")}>
              Bắt đầu
            </Link>
          </CardFooter>
        </Card>
      </div>
    </div>
  );
}
