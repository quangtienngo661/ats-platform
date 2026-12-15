import { CandidatesHeader } from '@/legacy/components/candidates/ui/CandidatesHeader';
import KanbanClient from '@/legacy/components/kanban/KanbanClient';
import { getAllApplicationsByJobAction, getKanbanBoardAction } from '@/servers/applications/applications.action';
import { getAIConfigAction } from '@/servers/ai-config/ai-config.action';
import { KanbanStoreProvider } from '@/stores/useKanbanStore';
import { InitSocketRoom } from '@/legacy/components/common/InitSocketRoom';

interface JobKanbanPageProps {
    params: Promise<{ jobId: string }>;
}

export default async function JobKanbanPage({ params }: JobKanbanPageProps) {
    const { jobId } = await params;

    const [kanbanResult, applications, aiProfiles] = await Promise.all([
        getKanbanBoardAction(jobId),
        getAllApplicationsByJobAction(jobId, { includeCancelled: true }),
        getAIConfigAction(),
    ]);
    const boardData = kanbanResult.board;
    const cancelledApplications = applications.filter((app) => app.status === 'cancelled');

    return (
        <KanbanStoreProvider key={`${jobId}:${JSON.stringify([boardData, cancelledApplications])}`} initialState={{ board: boardData, cancelled: cancelledApplications }}>
        <div className="flex flex-col h-full bg-[#F5F5F7]">
            <InitSocketRoom jobId={jobId} />
            <CandidatesHeader jobId={jobId} activeView="kanban" />
            <KanbanClient
                jobId={jobId}
                aiProfiles={aiProfiles}
            />
        </div>
        </KanbanStoreProvider>
    );
}
