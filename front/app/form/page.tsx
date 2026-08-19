"use client";

import { useForm } from "react-hook-form";
import { useState } from "react";
import { useRouter } from "next/navigation";

// ▼ ログインページを参考に、実際の認証サービス等のパスに合わせる（あるいは適切なサービスに置き換え）
import { ApplicationService } from "@/gen/application/v1/application_pb";
import { useMutation } from "@connectrpc/connect-query";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Separator } from "@/components/ui/separator";
import { Label } from "@/components/ui/label";
import {
  Field,
  FieldLabel,
  FieldError,
  FieldGroup,
} from "@/components/ui/field";

export default function ResumeFormPage() {
  const router = useRouter();

  // ▼ ログインページと同じように useMutation を使ってサーバー通信を準備
  // ※ 履歴書用のサービスが別にある場合は AuthService の部分を適宜変更してください
  const { mutate, isPending, error } = useMutation(ApplicationService.method.createApplication);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm({
    defaultValues: {
      name: "",
      furigana: "",
      birthDate: "",
      age: "",
      gender: "",
      postalCode: "",
      address: "",
      addressFurigana: "",
      phone: "",
      education: "",
      workHistory: "",
      desiredJob: "",
      personalRequest: "",
      photo: "",
    },
  });

   // ▼ 送信ボタンを押したときの処理（ログインページを参考にした実装）
   const onSubmit = async (data: any) => {
   //   // 写真ファイルがある場合はBase64に変換
   //   let photoBase64 = "";
   //   if (data.photo?.[0]) {
   //     const file = data.photo[0];
   //     photoBase64 = await new Promise((resolve) => {
   //       const reader = new FileReader();
   //       reader.onloadend = () => resolve(reader.result as string);
   //       reader.readAsDataURL(file);
   //     });
   //   }

    const payload = {
      ...data,
     //     photo: photoBase64,
    };
  
    mutate(payload, {
      onSuccess: (response) => {
        console.log("Resume submit success:", response);
        alert("履歴書の送信が完了しました！");
        router.push("/dashboard");
      },
      onError: (err) => {
        console.error("Resume submit failed:", err);
      },
    });
  };

  const genderValue = watch("gender");

  return (
    <main className="min-h-screen bg-muted/40 py-12 px-4 flex justify-center">
      <div className="max-w-3xl w-full">
        <Card className="shadow-lg border-t-8 border-t-primary">
          <CardHeader className="space-y-2">
            <CardTitle className="text-3xl font-bold">採用応募・履歴書フォーム</CardTitle>
            <CardDescription>
              以下の必要事項をもれなくご入力ください。
            </CardDescription>
          </CardHeader>
          
          <Separator className="mb-6" />

          <CardContent>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
              
              {/* 1. 基本情報 */}
              <FieldGroup className="space-y-4">
                <h3 className="text-lg font-semibold text-primary">基本情報</h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Field data-invalid={!!errors.name}>
                    <FieldLabel>氏名 <span className="text-destructive ml-1">*</span></FieldLabel>
                    <Input placeholder="山田 太郎" {...register("name", { required: "名前を入力してください" })} />
                    <FieldError errors={[errors.name]} />
                  </Field>

                  <Field data-invalid={!!errors.furigana}>
                    <FieldLabel>ふりがな <span className="text-destructive ml-1">*</span></FieldLabel>
                    <Input placeholder="やまだ たろう" {...register("furigana", { required: "ふりがなを入力してください" })} />
                    <FieldError errors={[errors.furigana]} />
                  </Field>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <Field data-invalid={!!errors.birthDate}>
                    <FieldLabel>出生日 <span className="text-destructive ml-1">*</span></FieldLabel>
                    <Input type="date" {...register("birthDate", { required: "出生日を入力してください" })} />
                    <FieldError errors={[errors.birthDate]} />
                  </Field>

                  <Field data-invalid={!!errors.age}>
                    <FieldLabel>年齢 <span className="text-destructive ml-1">*</span></FieldLabel>
                    <Input type="number" placeholder="25" {...register("age", { required: "年齢を入力してください" })} />
                    <FieldError errors={[errors.age]} />
                  </Field>

                  <Field data-invalid={!!errors.gender}>
                    <FieldLabel>性別 <span className="text-destructive ml-1">*</span></FieldLabel>
                    <RadioGroup
                      value={genderValue}
                      onValueChange={(val) => setValue("gender", val, { shouldValidate: true })}
                      className="flex space-x-4 pt-1"
                    >
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="male" id="male" />
                        <label htmlFor="male" className="text-sm cursor-pointer">男性</label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="female" id="female" />
                        <label htmlFor="female" className="text-sm cursor-pointer">女性</label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="other" id="other" />
                        <label htmlFor="other" className="text-sm cursor-pointer">その他</label>
                      </div>
                    </RadioGroup>
                    <FieldError errors={[errors.gender]} />
                  </Field>
                </div>

                {/* 顔写真 */}
                <div className="space-y-2">
                  <Label>顔写真</Label>
                  <Input type="file" accept="image/*" className="cursor-pointer" {...register("photo")} />
                  <p className="text-sm text-muted-foreground">3ヶ月以内に撮影した上半身の写真ファイルを選択してください。</p>
                </div>
              </FieldGroup>

              <Separator />

              {/* 2. 連絡先 */}
              <FieldGroup className="space-y-4">
                <h3 className="text-lg font-semibold text-primary">連絡先</h3>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Field data-invalid={!!errors.postalCode}>
                    <FieldLabel>郵便番号 <span className="text-destructive ml-1">*</span></FieldLabel>
                    <Input placeholder="123-4567" {...register("postalCode", { required: "郵便番号を入力してください" })} />
                    <FieldError errors={[errors.postalCode]} />
                  </Field>

                  <Field data-invalid={!!errors.phone}>
                    <FieldLabel>電話番号 <span className="text-destructive ml-1">*</span></FieldLabel>
                    <Input placeholder="090-1234-5678" {...register("phone", { required: "電話番号を入力してください" })} />
                    <FieldError errors={[errors.phone]} />
                  </Field>
                </div>

                <Field data-invalid={!!errors.address}>
                  <FieldLabel>現住所 <span className="text-destructive ml-1">*</span></FieldLabel>
                  <Input placeholder="東京都渋谷区..." {...register("address", { required: "現住所を入力してください" })} />
                  <FieldError errors={[errors.address]} />
                </Field>

                <Field data-invalid={!!errors.addressFurigana}>
                  <FieldLabel>現住所のふりがな <span className="text-destructive ml-1">*</span></FieldLabel>
                  <Input placeholder="とうきょうとしぶやく..." {...register("addressFurigana", { required: "現住所のふりがなを入力してください" })} />
                  <FieldError errors={[errors.addressFurigana]} />
                </Field>
              </FieldGroup>

              <Separator />

              {/* 3. 経歴 */}
              <FieldGroup className="space-y-4">
                <h3 className="text-lg font-semibold text-primary">学歴・職歴</h3>

                <Field data-invalid={!!errors.education}>
                  <FieldLabel>学歴 <span className="text-destructive ml-1">*</span></FieldLabel>
                  <Textarea placeholder="例：〇〇大学 卒業（2022年3月）" className="h-24 resize-none" {...register("education", { required: "学歴を入力してください" })} />
                  <FieldError errors={[errors.education]} />
                </Field>

                <Field data-invalid={!!errors.workHistory}>
                  <FieldLabel>職歴 <span className="text-destructive ml-1">*</span></FieldLabel>
                  <Textarea placeholder="例：株式会社〇〇 入社（2022年4月） / 現在に至る" className="h-28 resize-none" {...register("workHistory", { required: "職歴を入力してください" })} />
                  <FieldError errors={[errors.workHistory]} />
                </Field>
              </FieldGroup>

              <Separator />

              {/* 4. 希望条件・その他 */}
              <FieldGroup className="space-y-4">
                <h3 className="text-lg font-semibold text-primary">希望条件</h3>

                <Field data-invalid={!!errors.desiredJob}>
                  <FieldLabel>希望職種 <span className="text-destructive ml-1">*</span></FieldLabel>
                  <Input placeholder="フロントエンドエンジニア など" {...register("desiredJob", { required: "希望職種を入力してください" })} />
                  <FieldError errors={[errors.desiredJob]} />
                </Field>

                <div className="space-y-2">
                  <Label>本人希望記入欄</Label>
                  <Textarea placeholder="特になし、または給与・勤務時間等の希望があればご記入ください" className="h-24 resize-none" {...register("personalRequest")} />
                  <p className="text-sm text-muted-foreground">希望条件等がある場合はこちらに記載してください。</p>
                </div>
              </FieldGroup>

              {/* エラーメッセージの表示（ログインページを参考） */}
              {error && (
                <p className="rounded-md border border-destructive/20 bg-destructive/10 p-2.5 text-sm text-destructive">
                  {error.message}
                </p>
              )}

              {/* 送信ボタン */}
              <Button type="submit" className="w-full text-base py-6" disabled={isPending}>
                {isPending ? "送信中..." : "履歴書を送信する"}
              </Button>
              
            </form>
          </CardContent>

          <CardFooter className="bg-muted/20 text-xs text-muted-foreground justify-center py-4">
            Recruitment Application Form
          </CardFooter>
        </Card>
      </div>
    </main>
  );
}