import { useState } from 'react'
import Header from '../components/layout/Header'
import ConfirmModal from '../components/ui/ConfirmModal'
import SubjectCard from '../components/ui/SubjectCard'
import SubjectFormModal from '../components/ui/SubjectFormModal'
import { useSubjects } from '../context/useSubjects'

export default function MySubjects() {
  const {
    subjects,
    targetPercent,
    addSubject,
    updateSubject,
    deleteSubject,
    isLoading,
    loadError,
    refreshSubjects,
  } = useSubjects()
  const [searchQuery, setSearchQuery] = useState('')
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [editingSubject, setEditingSubject] = useState(null)
  const [deletingSubject, setDeletingSubject] = useState(null)
  const [isDeleting, setIsDeleting] = useState(false)
  const [deleteError, setDeleteError] = useState('')

  const trimmedQuery = searchQuery.trim().toLowerCase()
  const filteredSubjects = subjects.filter(
    (subject) =>
      subject.name.toLowerCase().includes(trimmedQuery) ||
      (subject.code || '').toLowerCase().includes(trimmedQuery),
  )

  function openAddModal() {
    setEditingSubject(null)
    setIsFormOpen(true)
  }

  function openEditModal(subject) {
    setEditingSubject(subject)
    setIsFormOpen(true)
  }

  function closeFormModal() {
    setIsFormOpen(false)
    setEditingSubject(null)
  }

  async function handleSaveSubject({ id, name, code, attended, total }) {
    let result
    if (id) {
      result = await updateSubject({ id, name, code, attended, total })
    } else {
      result = await addSubject({ name, code, attended, total })
    }
    if (!result.ok) {
      throw new Error(result.error)
    }
    closeFormModal()
  }

  async function handleConfirmDelete() {
    if (!deletingSubject) return

    setIsDeleting(true)
    setDeleteError('')
    try {
      await deleteSubject(deletingSubject.id)
      setDeletingSubject(null)
    } catch (error) {
      setDeleteError(error.message)
    } finally {
      setIsDeleting(false)
    }
  }

  return (
    <>
      <Header
        title="My subjects"
        subtitle="Search, add, edit, or remove subjects from your semester tracker."
        actions={
          <button
            type="button"
            onClick={openAddModal}
            disabled={isLoading}
            className="inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-gutter-sm rounded-[8px] bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container transition-colors duration-[120ms] disabled:opacity-60 disabled:cursor-not-allowed"
          >
            <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
              add
            </span>
            <span>Add subject</span>
          </button>
        }
      />

      {/* Search & Count Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
        <label className="w-full sm:max-w-sm">
          <span className="sr-only">Search subjects</span>
          <div className="relative flex items-center">
            <span
              className="material-symbols-outlined absolute left-gutter-md text-light-on-surface-variant text-title-lg pointer-events-none"
              aria-hidden="true"
            >
              search
            </span>
            <input
              type="search"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              placeholder="Search by subject name or code..."
              className="w-full pl-10 pr-gutter-md py-gutter-sm rounded-[8px] border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface text-body-md placeholder:text-light-on-surface-variant focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary"
            />
          </div>
        </label>

        <p className="text-body-sm text-light-on-surface-variant tabular-nums">
          Showing {filteredSubjects.length} of {subjects.length}{' '}
          {subjects.length === 1 ? 'subject' : 'subjects'}
        </p>
      </div>

      {/* Subject Grid / Empty States */}
      {isLoading ? (
        <section
          role="status"
          aria-live="polite"
          className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-xl text-center text-body-md text-light-on-surface-variant"
        >
          Loading your subjects...
        </section>
      ) : loadError ? (
        <section className="bg-light-surface-container-lowest border border-light-error rounded-md p-gutter-xl text-center flex flex-col items-center gap-gutter-sm">
          <h2 className="font-headline text-title-lg text-light-error">
            Could not load subjects
          </h2>
          <p role="alert" className="text-body-md text-light-on-surface-variant">
            {loadError}
          </p>
          <button
            type="button"
            onClick={refreshSubjects}
            className="mt-gutter-xs px-gutter-md py-gutter-sm rounded-[8px] bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container transition-colors duration-[120ms]"
          >
            Try again
          </button>
        </section>
      ) : filteredSubjects.length > 0 ? (
        <section
          aria-label="Subjects list"
          className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md items-stretch"
        >
          {filteredSubjects.map((subject) => (
            <SubjectCard
              key={subject.id}
              subject={subject}
              targetPercent={targetPercent}
              variant="manage"
              onEdit={openEditModal}
              onDelete={(subjectToDelete) => {
                setDeleteError('')
                setDeletingSubject(subjectToDelete)
              }}
            />
          ))}
        </section>
      ) : subjects.length === 0 ? (
        <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-xl shadow-[var(--shadow-card)] text-center flex flex-col items-center gap-gutter-sm">
          <div className="w-12 h-12 rounded-full bg-light-surface-container-low text-light-primary flex items-center justify-center">
            <span className="material-symbols-outlined text-headline-md" aria-hidden="true">
              menu_book
            </span>
          </div>
          <h2 className="font-headline text-title-lg text-light-on-surface">No subjects yet</h2>
          <p className="text-body-md text-light-on-surface-variant max-w-md">
            Add your first subject to start tracking attendance. Your subjects will be saved to your
            account.
          </p>
          <button
            type="button"
            onClick={openAddModal}
            className="mt-gutter-xs inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-gutter-sm rounded-[8px] bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container transition-colors duration-[120ms]"
          >
            <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
              add
            </span>
            <span>Add subject</span>
          </button>
        </section>
      ) : (
        <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-xl shadow-[var(--shadow-card)] text-center flex flex-col items-center gap-gutter-sm">
          <div className="w-12 h-12 rounded-full bg-light-surface-container-low text-light-on-surface-variant flex items-center justify-center">
            <span className="material-symbols-outlined text-headline-md" aria-hidden="true">
              search_off
            </span>
          </div>
          <h2 className="font-headline text-title-lg text-light-on-surface">
            No matching subjects
          </h2>
          <p className="text-body-md text-light-on-surface-variant max-w-md">
            Try clearing your search filter or add a new subject to start tracking its attendance.
          </p>
          <button
            type="button"
            onClick={() => setSearchQuery('')}
            className="mt-gutter-xs px-gutter-md py-gutter-sm rounded-[8px] border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface font-label text-label-lg hover:bg-light-surface-container-low transition-colors duration-[120ms]"
          >
            Clear search
          </button>
        </section>
      )}

      {/* Add / Edit Subject Modal */}
      <SubjectFormModal
        key={editingSubject ? editingSubject.id : isFormOpen ? 'new' : 'closed'}
        isOpen={isFormOpen}
        initialSubject={editingSubject}
        onClose={closeFormModal}
        onSave={handleSaveSubject}
      />

      {/* Delete Confirmation Modal */}
      <ConfirmModal
        isOpen={Boolean(deletingSubject)}
        title={deletingSubject ? `Delete ${deletingSubject.name}?` : 'Delete subject?'}
        description={
          deletingSubject
            ? `All ${deletingSubject.total} logged ${deletingSubject.total === 1 ? 'class' : 'classes'} for ${deletingSubject.name}${deletingSubject.code ? ` (${deletingSubject.code})` : ''} will be permanently removed.`
            : ''
        }
        confirmLabel="Delete subject"
        onCancel={() => {
          setDeletingSubject(null)
          setDeleteError('')
        }}
        onConfirm={handleConfirmDelete}
        isConfirming={isDeleting}
        error={deleteError}
      />
    </>
  )
}
