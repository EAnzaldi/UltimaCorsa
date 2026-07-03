import { Form, Button, Alert } from 'react-bootstrap';
import { useActionState, useState } from 'react';
import { useNavigate } from 'react-router';

export function LoginForm(props) {
    const navigate = useNavigate();
    const [errorMessage, setErrorMessage] = useState('');
    const [show, setShow] = useState(false);

    const initialState = {
        username: '',
        password: ''
    };

    const handleSubmit = async (prevState, formData) => {
        const credentials = { 
            username: formData.get('username'), 
            password: formData.get('password') 
        };
        try {
            await props.handleLogin(credentials);
            navigate( "/game" );   
            return { username: '', password: '', error: null };
        } catch (error) {
            console.log(error.message)
            if(error.message === "Unauthorized")
                setErrorMessage("Invalid username and/or password");
            else
                setErrorMessage(error.message);
            setShow(true);
            return { 
                username: credentials.username, 
                password: credentials.password, 
                error: error.message 
            };
        }
    }

    const [state, formAction] = useActionState(handleSubmit, initialState);

    return(
        <div className="d-flex justify-content-center align-items-center" style={{ flex: 1 }}>
            <Form action={formAction} style={{ width: 350 }}>
                <Alert
                    dismissible
                    show={show}
                    onClose={() => setShow(false)}
                    variant="danger">
                    {errorMessage}
                </Alert>
                <Form.Group>
                <Form.Label>Username</Form.Label>
                <Form.Control name="username" type="text" required={true} minLength={2} defaultValue={state.username} placeholder="Inserire lo username"></Form.Control>
                </Form.Group>
                <Form.Group>
                <Form.Label>Password</Form.Label>
                <Form.Control name="password" type="password" required={true} minLength={8} defaultValue={state.password} placeholder="Inserire la password" ></Form.Control>
                </Form.Group>
                <Button variant="primary" type="submit" className="mt-3">Login</Button>
            </Form>
        </div>
    );

}