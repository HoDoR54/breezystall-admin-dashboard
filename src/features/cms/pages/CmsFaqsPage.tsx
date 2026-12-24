import { FaqsPreview } from "../components/preview/FaqsPreview"
import { OrderedItemsManager } from "../components/OrderedItemsManager"
import type { ItemFormValues } from "../components/ItemFormDialog"
import {
    useCmsFaqs,
    useCreateCmsFaq,
    useDeleteCmsFaq,
    useReorderCmsFaqs,
    useUpdateCmsFaq,
} from "../hooks"

export default function CmsFaqsPage() {
    const faqsQuery = useCmsFaqs()
    const createFaq = useCreateCmsFaq()
    const updateFaq = useUpdateCmsFaq()
    const deleteFaq = useDeleteCmsFaq()
    const reorderFaqs = useReorderCmsFaqs()

    return (
        <OrderedItemsManager
            items={faqsQuery.data?.map((faq) => ({
                id: faq.id,
                heading: faq.question,
                body: faq.answer,
                sortOrder: faq.sortOrder,
            }))}
            isPending={faqsQuery.isPending}
            error={faqsQuery.isError ? faqsQuery.error : undefined}
            emptyMessage="No FAQs yet."
            headingLabel="Question"
            bodyLabel="Answer"
            onCreate={async (values: ItemFormValues) => {
                await createFaq.mutateAsync({
                    question: values.heading,
                    answer: values.body,
                })
            }}
            onUpdate={async (id, values) => {
                await updateFaq.mutateAsync({
                    id,
                    body: {
                        question: values.heading,
                        answer: values.body,
                    },
                })
            }}
            onDelete={async (id) => {
                await deleteFaq.mutateAsync(id)
            }}
            onReorder={async (ids) => {
                await reorderFaqs.mutateAsync(ids)
            }}
            preview={<FaqsPreview faqs={faqsQuery.data} />}
        />
    )
}
