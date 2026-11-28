import type { Metadata } from "next";
import { FeedbackInbox } from "@/components/requests/feedback-inbox";
import { PageBody, PageHeader } from "@/components/shell/page-header";
import { getFeedback } from "@/lib/data/queries";

export const metadata: Metadata = { title: "Feedback" };

export default async function FeedbackPage({ searchParams }: PageProps<"/feedback">) {
  const sp = await searchParams;
  const items = await getFeedback("feedback");
  return (
    <>
      <PageHeader title="Feedback" sub="What people think, sent with “Send feedback”" />
      <PageBody>
        <FeedbackInbox items={items} openId={typeof sp.open === "string" ? sp.open : null} />
      </PageBody>
    </>
  );
}
