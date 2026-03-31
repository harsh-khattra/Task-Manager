import { useFormik } from "formik";
import * as Yup from 'yup';
import { observer } from "mobx-react-lite";
import { useNavigate } from "react-router-dom";
import { useStore } from "../../../context/storeProvider";
import { Link } from 'react-router-dom';
import { useEffect } from "react";


function SignUpComponent() {
    const navigate = useNavigate();
    const { userStore } = useStore();

    useEffect(() => {
        if (userStore.sessionUser) {
            navigate('/');
        } else {
            navigate('/signup');
        }
    }, [userStore.sessionUser]);


    const formik = useFormik({
        initialValues: {
            userName: '',
            email: '',
            password: '',
        },
        validationSchema: Yup.object({
            userName: Yup.string().required('username is required'),
            email: Yup.string().email('Invalid email').required('Email is required'),
            password: Yup.string().min(8, 'Password must be at least 8 characters').required('Password is required'),
        }),
        onSubmit: async (values) => {
            const newUser = {
                ...values,
            };
            console.log(values.email);
            const success = await userStore.signupUser(newUser);
            console.log(newUser);
            if (success) {
                navigate('/login');
            }
        },
    });
    return (
        <div className="container mt-5 height-100 justify-content-center align-items-center width-100">
            <div className="row justify-content-center">
                <div className="col-md-6">
                    <div className="card">
                        <div className="card-body">
                            <h3 className="card-title text-center">SignUp</h3>
                            <form onSubmit={formik.handleSubmit}>
                                <div className="mb-3">
                                    <label htmlFor="userName" className="form-label">UserName</label>
                                    <input
                                        id="userName"
                                        name="userName"
                                        type="text"
                                        className={`form-control ${formik.touched.userName && formik.errors.userName ? 'is-invalid' : ''}`}
                                        placeholder="Enter your username"
                                        onChange={formik.handleChange}
                                        onBlur={formik.handleBlur}
                                        value={formik.values.userName}
                                    />
                                    {formik.touched.userName && formik.errors.userName && (
                                        <div className="invalid-feedback">{formik.errors.userName} </div>
                                    )}
                                </div>
                                <div className="mb-3">
                                    <label htmlFor="email" className="form-label"> Email</label>
                                    <input
                                        id="email"
                                        name="email"
                                        type="email"
                                        className={`form-control ${formik.touched.email && formik.errors.email ? 'is-invalid' : ''}`}
                                        placeholder="Enter your email"
                                        onChange={formik.handleChange}
                                        onBlur={formik.handleBlur}
                                        value={formik.values.email}
                                    />
                                    {formik.touched.email && formik.errors.email && (
                                        <div className="invalid-feedback">{formik.errors.email}</div>
                                    )}

                                </div>
                                <div className="mb-3">
                                    <label htmlFor="password" className="form-label">Password</label>
                                    <input
                                        id="password"
                                        name="password"
                                        type="password"
                                        className={`form-control ${formik.touched.password && formik.errors.password ? 'is-invalid' : ''}`}
                                        placeholder="Enter your password"
                                        onChange={formik.handleChange}
                                        onBlur={formik.handleBlur}
                                        value={formik.values.password}
                                    />
                                    {formik.touched.password && formik.errors.password && (
                                        <div className="invalid-feedback">{formik.errors.password}</div>
                                    )}
                                </div>
                                <button type="submit" className="btn btn-primary w-100" disabled={formik.isSubmitting}>SignUp</button>
                                <Link to='/login' className="d-block text-center mt-3">Already have an account? Login</Link>
                                {userStore.userState.isError && (
                                    <div className="alert alert-danger mt-3" role='alert'>
                                        {userStore.userState.isError}
                                    </div>
                                )}
                            </form>
                        </div>

                    </div>
                </div>
            </div>


        </div>
    )
}

export default observer(SignUpComponent);