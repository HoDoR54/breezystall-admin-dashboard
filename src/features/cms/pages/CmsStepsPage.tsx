import { OrderedItemsManager } from "../components/OrderedItemsManager"
import type { ItemFormValues } from "../components/ItemFormDialog"
import {
    useCmsSteps,
    useCreateCmsStep,
    useDeleteCmsStep,
    useReorderCmsSteps,
    useUpdateCmsStep,
} from "../hooks"

export default function CmsStepsPage() {
    const stepsQuery = useCmsSteps()
    const createStep = useCreateCmsStep()
    const updateStep = useUpdateCmsStep()
    const deleteStep = useDeleteCmsStep()
    const reorderSteps = useReorderCmsSteps()

    return (
        <OrderedItemsManager
            title="How it works"
            description="The steps in the landing page how-it-works section."
            items={stepsQuery.data?.map((step) => ({
                id: step.id,
                heading: step.title,
                body: step.description,
                sortOrder: step.sortOrder,
            }))}
            isPending={stepsQuery.isPending}
            error={stepsQuery.isError ? stepsQuery.error : undefined}
            emptyMessage="No steps yet."
            headingLabel="Title"
            bodyLabel="Description"
            onCreate={async (values: ItemFormValues) => {
                await createStep.mutateAsync({
                    title: values.heading,
                    description: values.body || null,
                })
            }}
            onUpdate={async (id, values) => {
                await updateStep.mutateAsync({
                    id,
                    body: {
                        title: values.heading,
                        description: values.body || null,
                    },
                })
            }}
            onDelete={async (id) => {
                await deleteStep.mutateAsync(id)
            }}
            onReorder={async (ids) => {
                await reorderSteps.mutateAsync(ids)
            }}
        />
    )
}
