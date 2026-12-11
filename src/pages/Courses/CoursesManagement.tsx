import { useState } from 'react';
import type { Course } from '../../api/courses';
import CourseList from './CourseList';
import CourseDetails from './CourseDetails';
import CreateCourse from './CreateCourse';

type CoursesView = 'list' | 'create' | 'edit' | 'details';

/**
 * Courses tab container — mirrors JobsManagement navigation style
 * (list ↔ create/edit) with an additional read-only details view.
 */
export default function CoursesManagement() {
  const [view, setView] = useState<CoursesView>('list');
  const [selectedCourseId, setSelectedCourseId] = useState<number | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);

  const goToList = (shouldRefresh = false) => {
    setView('list');
    setSelectedCourseId(null);
    if (shouldRefresh) {
      setRefreshKey((key) => key + 1);
    }
  };

  if (view === 'create') {
    return (
      <CreateCourse
        mode="create"
        onSuccess={() => goToList(true)}
        onCancel={() => goToList(false)}
      />
    );
  }

  if (view === 'edit' && selectedCourseId !== null) {
    return (
      <CreateCourse
        mode="edit"
        courseId={selectedCourseId}
        onSuccess={() => goToList(true)}
        onCancel={() => goToList(false)}
      />
    );
  }

  if (view === 'details' && selectedCourseId !== null) {
    return (
      <CourseDetails
        courseId={selectedCourseId}
        onBack={(shouldRefresh) => goToList(shouldRefresh)}
        onEdit={(course: Course) => {
          setSelectedCourseId(course.id);
          setView('edit');
        }}
      />
    );
  }

  return (
    <CourseList
      refreshKey={refreshKey}
      onCreate={() => {
        setSelectedCourseId(null);
        setView('create');
      }}
      onEdit={(course: Course) => {
        setSelectedCourseId(course.id);
        setView('edit');
      }}
      onView={(course: Course) => {
        setSelectedCourseId(course.id);
        setView('details');
      }}
    />
  );
}
