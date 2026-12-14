import type { Metadata } from "next";
import Image from "next/image";
import { PageBody, PageHeader } from "@/components/common/page-header";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { facilities } from "@/lib/sample-data";

export const metadata: Metadata = { title: "공원안내" };

// SCR-011 공원안내 (T0~T6 탭, FN-020)
export default function ParkInfoPage() {
  return (
    <>
      <PageHeader title="공원안내" description="탱크마다 다른 이야기를 둘러보세요." crumbs={[{ label: "공원소개" }, { label: "공원안내" }]} />
      <PageBody>
        <Tabs defaultValue="T0">
          <TabsList className="-mx-4 mb-8 h-auto w-[calc(100%+2rem)] justify-start gap-1 overflow-x-auto rounded-none bg-transparent px-4 md:mx-0 md:w-full md:px-0">
            {facilities.map((f) => (
              <TabsTrigger
                key={f.code}
                value={f.code}
                className="h-11 shrink-0 rounded-full border px-4 data-active:border-primary data-active:bg-primary data-active:text-primary-foreground"
              >
                {f.code} {f.name}
              </TabsTrigger>
            ))}
          </TabsList>
          {facilities.map((f) => (
            <TabsContent key={f.code} value={f.code} className="grid gap-8 md:grid-cols-[2fr_3fr] md:gap-12">
              <Image src={f.image} alt={`${f.code} ${f.name}`} width={380} height={304} className="w-full rounded-[24px_0_24px_24px] object-cover" />
              <div>
                <p className="font-heading text-5xl text-brand/30">{f.code}</p>
                <h2 className="mt-1 text-3xl">{f.name}</h2>
                <p className="mt-4 text-lg font-semibold">{f.lead}</p>
                <p className="mt-3 leading-relaxed text-muted-foreground">{f.body}</p>
              </div>
            </TabsContent>
          ))}
        </Tabs>
      </PageBody>
    </>
  );
}
