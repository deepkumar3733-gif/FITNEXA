import { useEffect, useState, type FormEvent } from 'react'
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  orderBy,
  query,
  updateDoc,
  serverTimestamp,
} from 'firebase/firestore'
import { db } from './firebase'

type Exercise = {
  id: string
  name: string
  minutes: number
}

type WorkoutPlan = {
  id: string
  name: string
  date: string
  exercises: Exercise[]
  completed: boolean
}

type Props = {
  userId: string
}

const today = () => {
  const date = new Date()
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

const createExercise = (): Exercise => ({
  id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
  name: '',
  minutes: 5,
})

export default function WorkoutPlanner({ userId }: Props) {
  const [plans, setPlans] = useState<WorkoutPlan[]>([])
  const [planName, setPlanName] = useState('')
  const [planDate, setPlanDate] = useState(today())
  const [exerciseList, setExerciseList] = useState<Exercise[]>([
    {
      id: 'starter-1',
      name: 'March in Place',
      minutes: 3,
    },
    {
      id: 'starter-2',
      name: 'Standing Side Steps',
      minutes: 3,
    },
    {
      id: 'starter-3',
      name: 'Gentle Cool Down',
      minutes: 2,
    },
  ])

  const [editingId, setEditingId] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const plansRef = collection(db, 'users', userId, 'workoutPlans')

  // LOAD PLANS FROM FIRESTORE
  useEffect(() => {
    const plansQuery = query(plansRef, orderBy('createdAt', 'desc'))

    const unsubscribe = onSnapshot(
      plansQuery,
      (snapshot) => {
        const loadedPlans = snapshot.docs.map((item) => {
          const data = item.data()

          return {
            id: item.id,
            name: data.name || 'Untitled Workout',
            date: data.date || today(),
            exercises: Array.isArray(data.exercises)
              ? data.exercises
              : [],
            completed: Boolean(data.completed),
          } as WorkoutPlan
        })

        setPlans(loadedPlans)
      },
      (snapshotError) => {
        console.error('Workout planner loading error:', snapshotError)
        setError('Unable to load plans. Check your Firestore rules.')
      }
    )

    return () => unsubscribe()
  }, [userId])

  function updateExercise(
    id: string,
    field: keyof Exercise,
    value: string | number
  ) {
    setExerciseList((previous) =>
      previous.map((exercise) =>
        exercise.id === id
          ? {
              ...exercise,
              [field]: value,
            }
          : exercise
      )
    )
  }

  function addExercise() {
    setExerciseList((previous) => [
      ...previous,
      createExercise(),
    ])
  }

  function removeExercise(id: string) {
    setExerciseList((previous) =>
      previous.filter((exercise) => exercise.id !== id)
    )
  }

  function resetForm() {
    setPlanName('')
    setPlanDate(today())
    setExerciseList([
      {
        id: 'starter-1',
        name: 'March in Place',
        minutes: 3,
      },
      {
        id: 'starter-2',
        name: 'Standing Side Steps',
        minutes: 3,
      },
      {
        id: 'starter-3',
        name: 'Gentle Cool Down',
        minutes: 2,
      },
    ])
    setEditingId(null)
  }

  async function savePlan(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    setSuccess('')

    const cleanName = planName.trim()
    const cleanExercises = exerciseList
      .map((exercise) => ({
        ...exercise,
        name: exercise.name.trim(),
        minutes: Number(exercise.minutes),
      }))
      .filter(
        (exercise) =>
          exercise.name.length > 0 &&
          Number.isFinite(exercise.minutes) &&
          exercise.minutes >= 1 &&
          exercise.minutes <= 180
      )

    if (!cleanName) {
      setError('Please enter a workout plan name.')
      return
    }

    if (cleanExercises.length === 0) {
      setError('Please add at least one valid exercise.')
      return
    }

    if (cleanExercises.length > 20) {
      setError('A plan can contain up to 20 exercises.')
      return
    }

    if (!planDate) {
      setError('Please select a workout date.')
      return
    }

    setSaving(true)

    try {
      const planData = {
        name: cleanName,
        date: planDate,
        exercises: cleanExercises,
      }

      if (editingId) {
        await updateDoc(
          doc(db, 'users', userId, 'workoutPlans', editingId),
          planData
        )
        setSuccess('Workout plan updated successfully.')
      } else {
        await addDoc(plansRef, {
          ...planData,
          completed: false,
          createdAt: serverTimestamp(),
        })
        setSuccess('Your workout plan has been saved.')
      }

      resetForm()
    } catch (saveError) {
      console.error('Workout plan saving error:', saveError)
      setError('Unable to save plan. Check your internet and Firestore rules.')
    } finally {
      setSaving(false)
    }
  }

  function editPlan(plan: WorkoutPlan) {
    setPlanName(plan.name)
    setPlanDate(plan.date)
    setExerciseList(
      plan.exercises.map((exercise) => ({
        ...exercise,
        id: exercise.id || `${Date.now()}-${Math.random()}`,
      }))
    )
    setEditingId(plan.id)
    setError('')
    setSuccess('')
    document
      .getElementById('workout-planner-form')
      ?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  async function deletePlan(planId: string) {
    const confirmed = window.confirm(
      'Are you sure you want to delete this workout plan?'
    )

    if (!confirmed) return

    setError('')
    setSuccess('')

    try {
      await deleteDoc(
        doc(db, 'users', userId, 'workoutPlans', planId)
      )
      setSuccess('Workout plan deleted.')
      if (editingId === planId) resetForm()
    } catch (deleteError) {
      console.error(deleteError)
      setError('Unable to delete this plan.')
    }
  }

  async function toggleComplete(plan: WorkoutPlan) {
    setError('')
    setSuccess('')

    try {
      await updateDoc(
        doc(db, 'users', userId, 'workoutPlans', plan.id),
        { completed: !plan.completed }
      )
      setSuccess(
        plan.completed
          ? 'Workout marked as incomplete.'
          : 'Workout marked as completed!'
      )
    } catch (updateError) {
      console.error(updateError)
      setError('Unable to update workout status.')
    }
  }

  const totalMinutes = exerciseList.reduce(
    (total, exercise) => total + (Number(exercise.minutes) || 0),
    0
  )

  return (
    <section className="planner-section">
      <div className="planner-heading">
        <div>
          <span>PLAN YOUR MOVEMENT</span>
          <h2>Workout Planner</h2>
          <p>Create and manage your personal workout schedule.</p>
        </div>
        <div className="planner-heading-icon">🗓️</div>
      </div>

      <form
        id="workout-planner-form"
        className="planner-form"
        onSubmit={savePlan}
      >
        <div className="planner-form-title">
          <span>{editingId ? '✏️ EDIT PLAN' : '＋ CREATE NEW PLAN'}</span>
          <small>Build a routine that feels comfortable for you.</small>
        </div>

        <label htmlFor="planner-name">Workout plan name</label>
        <input
          id="planner-name"
          type="text"
          placeholder="Example: My Morning Routine"
          value={planName}
          onChange={(event) => setPlanName(event.target.value)}
          maxLength={60}
          required
        />

        <label htmlFor="planner-date">Workout date</label>
        <input
          id="planner-date"
          type="date"
          value={planDate}
          onChange={(event) => setPlanDate(event.target.value)}
          required
        />

        <div className="planner-exercise-heading">
          <div>
            <h3>Exercises</h3>
            <p>Add activities and choose a comfortable duration.</p>
          </div>
          <span>{exerciseList.length} items</span>
        </div>

        <div className="planner-exercise-list">
          {exerciseList.map((exercise, index) => (
            <div className="planner-exercise" key={exercise.id}>
              <span className="planner-exercise-number">
                {String(index + 1).padStart(2, '0')}
              </span>

              <input
                type="text"
                aria-label={`Exercise ${index + 1} name`}
                placeholder="Exercise name"
                value={exercise.name}
                onChange={(event) =>
                  updateExercise(
                    exercise.id,
                    'name',
                    event.target.value
                  )
                }
                maxLength={60}
                required
              />

              <div className="planner-duration">
                <input
                  type="number"
                  aria-label={`Exercise ${index + 1} duration`}
                  min="1"
                  max="180"
                  value={exercise.minutes}
                  onChange={(event) =>
                    updateExercise(
                      exercise.id,
                      'minutes',
                      Number(event.target.value)
                    )
                  }
                  required
                />
                <span>min</span>
              </div>

              <button
                type="button"
                className="planner-remove-exercise"
                onClick={() => removeExercise(exercise.id)}
                aria-label="Remove exercise"
                title="Remove exercise"
              >
                ×
              </button>
            </div>
          ))}
        </div>

        <button
          type="button"
          className="planner-add-exercise"
          onClick={addExercise}
          disabled={exerciseList.length >= 20}
        >
          ＋ Add Exercise
        </button>

        <div className="planner-total">
          <span>Estimated total duration</span>
          <strong>{totalMinutes} minutes</strong>
        </div>

        <div className="planner-form-actions">
          <button
            type="submit"
            className="primary-button"
            disabled={saving}
          >
            {saving
              ? 'Saving...'
              : editingId
                ? 'Update Workout Plan'
                : 'Save Workout Plan →'}
          </button>

          {editingId && (
            <button
              type="button"
              className="secondary-button"
              onClick={resetForm}
            >
              Cancel Edit
            </button>
          )}
        </div>

        {error && <p className="planner-error">{error}</p>}
        {success && <p className="planner-success">{success}</p>}
      </form>

      <div className="planner-saved-heading">
        <div>
          <span>YOUR PERSONAL SCHEDULE</span>
          <h2>Saved Workout Plans</h2>
        </div>
        <span className="planner-plan-count">
          {plans.length} {plans.length === 1 ? 'PLAN' : 'PLANS'}
        </span>
      </div>

      {plans.length === 0 ? (
        <div className="planner-empty">
          <div>📋</div>
          <h3>No workout plans yet</h3>
          <p>Create your first plan using the form above.</p>
        </div>
      ) : (
        <div className="planner-plan-list">
          {plans.map((plan) => {
            const duration = plan.exercises.reduce(
              (total, exercise) =>
                total + (Number(exercise.minutes) || 0),
              0
            )

            return (
              <article
                className={`planner-plan-card ${
                  plan.completed ? 'is-completed' : ''
                }`}
                key={plan.id}
              >
                <div className="planner-plan-top">
                  <div>
                    <span className="planner-plan-date">
                      📅 {plan.date}
                    </span>
                    <h3>{plan.name}</h3>
                  </div>

                  <span
                    className={`planner-status ${
                      plan.completed ? 'done' : 'pending'
                    }`}
                  >
                    {plan.completed ? '✓ COMPLETED' : '○ PLANNED'}
                  </span>
                </div>

                <div className="planner-plan-meta">
                  <span>🏃 {plan.exercises.length} exercises</span>
                  <span>⏱️ {duration} minutes</span>
                </div>

                <div className="planner-plan-exercises">
                  {plan.exercises.map((exercise, index) => (
                    <div key={exercise.id || index}>
                      <span>{index + 1}. {exercise.name}</span>
                      <small>{exercise.minutes} min</small>
                    </div>
                  ))}
                </div>

                <div className="planner-plan-actions">
                  <button
                    type="button"
                    className="planner-complete-button"
                    onClick={() => toggleComplete(plan)}
                  >
                    {plan.completed
                      ? '↶ Mark Incomplete'
                      : '✓ Mark Complete'}
                  </button>

                  <button
                    type="button"
                    className="planner-edit-button"
                    onClick={() => editPlan(plan)}
                  >
                    ✎ Edit
                  </button>

                  <button
                    type="button"
                    className="planner-delete-button"
                    onClick={() => deletePlan(plan.id)}
                  >
                    🗑 Delete
                  </button>
                </div>
              </article>
            )
          })}
        </div>
      )}
    </section>
  )
}