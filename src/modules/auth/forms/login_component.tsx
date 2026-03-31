import { useFormik } from 'formik';
import * as Yup from 'yup';
import { observer } from 'mobx-react-lite';
import { useNavigate } from 'react-router-dom';
import { Link } from 'react-router-dom';
import { useStore } from '../../../context/storeProvider';
import { useEffect } from 'react';


function LoginComponent() {
    const navigate = useNavigate();
    const { userStore } = useStore();

    useEffect(() => {
        if (userStore.sessionUser) {
            navigate('/');
        }else{
            navigate('/login');
        }
    }, [userStore.sessionUser]);
    


    const formik = useFormik({
        initialValues: {
            email: '',
            password: '',
        },
        validationSchema: Yup.object({
            email: Yup.string().email("Invalid email address").required("Required"),
            password: Yup.string().min(6, 'Password must be at least 6 characters').required('Required'),
        }),
        onSubmit: async (values) => {
            const success = await userStore.loginUser(values);

            if (success) {
                navigate('/');
            }
        }
    });

    return (
        <div className='container mt-5 height-100 justify-content-center align-items-center width-100'>
            <div className='col-md-6'>
                <div className='card'>
                    <div className='card-body'>
                        <h3 className='card-title text-center'>Login</h3>
                        <form onSubmit={formik.handleSubmit}>

                            <div className='mb-3'>
                                <label htmlFor='email' className='form-label'>Email</label>
                                <input
                                    id='email'
                                    name='email'
                                    type='email'
                                    className={`form-control ${formik.touched.email && formik.errors.email ? "is-invalid" : ""}`}
                                    placeholder='Enter Email'
                                    onChange={formik.handleChange}
                                    onBlur={formik.handleBlur}
                                    value={formik.values.email}
                                />
                                {formik.touched.email && formik.errors.email && (
                                    <div className='invalid-feedback'>{formik.errors.email} </div>
                                )}
                            </div>

                            <div className='mb-3'>
                                <label htmlFor='password' className='form-label'>Password</label>
                                <input
                                    id='password'
                                    name='password'
                                    type='password'
                                    className={`form-control ${formik.touched.password && formik.errors.password ? "is-invalid" : ""}`}
                                    placeholder='Enter your password'
                                    onChange={formik.handleChange}
                                    onBlur={formik.handleBlur}
                                    value={formik.values.password}
                                />
                                {formik.touched.password && formik.errors.password && (
                                    <div className='invalid-feedback'>{formik.errors.password}</div>
                                )}
                            </div>
                            <button type='submit' className='btn btn-primary w-100'>Login</button>
                            <Link to='/signup' className='d-block text-center mt-3'>Don't have an Account? Signup</Link>

                            {userStore.userState.isError && (
                                <div className='alert alert-danger mt-3' role='alert'>
                                    {userStore.userState.isError}
                                </div>
                            )}
                        </form>
                    </div>
                </div>

            </div>

        </div>
    );
};
export default observer(LoginComponent);