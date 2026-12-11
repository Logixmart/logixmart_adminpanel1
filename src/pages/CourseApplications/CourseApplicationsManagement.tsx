import { useState } from 'react';
import CourseApplicationList from './CourseApplicationList';
import CourseApplicationDetails from './CourseApplicationDetails';

type ApplicationsView = 'list' | 'details';

export default function CourseApplicationsManagement() {
  const [view, setView] = useState<ApplicationsView>('list');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);

  const goToList = (shouldRefresh = false) => {
    setView('list');
    setSelectedId(null);
    if (shouldRefresh) {
      setRefreshKey((key) => key + 1);
    }
  };

  if (view === 'details' && selectedId) {
    return (
      <CourseApplicationDetails
        applicationId={selectedId}
        onBack={(shouldRefresh) => goToList(shouldRefresh)}
      />
    );
  }

  return (
    <CourseApplicationList
      refreshKey={refreshKey}
      onView={(id) => {
        setSelectedId(id);
        setView('details');
      }}
    />
  );
}
