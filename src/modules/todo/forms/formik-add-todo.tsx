import * as Yup from 'yup';
import { useFormik } from 'formik';
import todoStore from '../../../core/store/todo_store';
import { observer } from 'mobx-react-lite';
import type { ITodo } from '../../../models/i_common';
import { supabaseClient } from '../../../helpers/supabase';

function FormikForm() {
    const formik = useFormik({
        enableReinitialize: true,
        initialValues: {
            todo: todoStore.editingTodo?.todo || '',
            startTime: todoStore.editingTodo?.startTime
                ? new Date(todoStore.editingTodo.startTime).toISOString().slice(0, 16) : '',
            endTime: todoStore.editingTodo?.endTime ? new Date(todoStore.editingTodo.endTime).toISOString().slice(0, 16) : '',
        },
        validationSchema: Yup.object({
            todo: Yup.string().min(3, 'todo must be of 3 characters').trim().required('text is required'),
            startTime: Yup.date().test(
                'not-in-past', 'Date cannot be in past',
                function (value) {
                    if (!value) return false;
                    const selected = new Date(value);
                    const today = new Date();
                    today.setHours(0, 0, 0, 0);
                    return selected >= today;
                }
            ).required("Enter start Date"),
            endTime: Yup.date().required("Enter End Time").min(Yup.ref('startTime'), "End Time must be after Start Time"),
        }),
        onSubmit: async (values, { resetForm }) => {
            const { data: { user } } = await supabaseClient.auth.getUser();

            if (!user) {
                console.log("User not logged in");
                return;
            }

            const newTodo: ITodo = {
                id: Date.now(),
                todo: values.todo,
                startTime: new Date(values.startTime),
                endTime: new Date(values.endTime),
                completed: false,
                userId: user.id
            };

            const success = await todoStore.addTodo([newTodo]);
            if (success) resetForm();
        }
    });
    return (
        <form onSubmit={formik.handleSubmit}>
            <div className="mb-3">
                <label htmlFor="todo" className="form-label">Title</label>
                <input
                    id="todo"
                    name="todo"
                    type="text"
                    className={`form-control ${formik.touched.todo && formik.errors.todo ? 'is-invalid' : ''}`}
                    placeholder="Enter your Todo"
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                    value={formik.values.todo}
                />
                {formik.touched.todo && formik.errors.todo && (
                    <div className="invalid-feedback">{formik.errors.todo} </div>
                )}
            </div>
            <div className="mb-3">
                <label htmlFor="startTime" className="form-label">Start Time</label>
                <input
                    id="startTime"
                    name="startTime"
                    type="datetime-local"
                    className={`form-control ${formik.touched.startTime && formik.errors.startTime ? 'is-invalid' : ''}`}
                    placeholder="Enter your Todo"
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                    value={formik.values.startTime}
                />
                {formik.touched.startTime && formik.errors.startTime && (
                    <div className="invalid-feedback">{formik.errors.startTime} </div>
                )}
            </div>
            <div className="mb-3">
                <label htmlFor="endTime" className="form-label">End Time</label>
                <input
                    id="endTime"
                    name="endTime"
                    type="datetime-local"
                    className={`form-control ${formik.touched.endTime && formik.errors.endTime ? 'is-invalid' : ''}`}
                    placeholder="Enter your endTime"
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                    value={formik.values.endTime}
                />
                {formik.touched.endTime && formik.errors.endTime && (
                    <div className="invalid-feedback">{formik.errors.endTime} </div>
                )}
            </div>

            <button type="submit" className="btn btn-primary" disabled={formik.isSubmitting}>
                {todoStore.editId ? "Update" : "Add"}
            </button>
            {todoStore.todoStore.isError && (
                <div className='alert alert-danger mt-3' role='alert'>
                    {todoStore.todoStore.isError}
                </div>
            )}


        </form>
    )
}

export default observer(FormikForm);
