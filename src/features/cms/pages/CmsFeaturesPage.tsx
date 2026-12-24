import { FeaturesPreview } from "../components/preview/FeaturesPreview"
import { OrderedItemsManager } from "../components/OrderedItemsManager"
import type { ItemFormValues } from "../components/ItemFormDialog"
import {
    useCmsFeatures,
    useCreateCmsFeature,
    useDeleteCmsFeature,
    useReorderCmsFeatures,
    useUpdateCmsFeature,
} from "../hooks"

export default function CmsFeaturesPage() {
    const featuresQuery = useCmsFeatures()
    const createFeature = useCreateCmsFeature()
    const updateFeature = useUpdateCmsFeature()
    const deleteFeature = useDeleteCmsFeature()
    const reorderFeatures = useReorderCmsFeatures()

    return (
        <OrderedItemsManager
            items={featuresQuery.data?.map((feature) => ({
                id: feature.id,
                heading: feature.title,
                body: feature.description,
                sortOrder: feature.sortOrder,
            }))}
            isPending={featuresQuery.isPending}
            error={featuresQuery.isError ? featuresQuery.error : undefined}
            emptyMessage="No feature cards yet."
            headingLabel="Title"
            bodyLabel="Description"
            onCreate={async (values: ItemFormValues) => {
                await createFeature.mutateAsync({
                    title: values.heading,
                    description: values.body || null,
                })
            }}
            onUpdate={async (id, values) => {
                await updateFeature.mutateAsync({
                    id,
                    body: {
                        title: values.heading,
                        description: values.body || null,
                    },
                })
            }}
            onDelete={async (id) => {
                await deleteFeature.mutateAsync(id)
            }}
            onReorder={async (ids) => {
                await reorderFeatures.mutateAsync(ids)
            }}
            preview={<FeaturesPreview features={featuresQuery.data} />}
        />
    )
}
