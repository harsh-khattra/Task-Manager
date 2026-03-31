import { Button, Snackbar, Alert } from '@mui/material'
import { observer } from 'mobx-react-lite'
import { useEffect, useState } from 'react';
import TodoComponent from './components/todo-component';
import type { ITodo, CalenderInfo } from '../../models/i_common';

import { Calendar, dateFnsLocalizer,  type View } from 'react-big-calendar';
import withDragAndDrop from 'react-big-calendar/lib/addons/dragAndDrop';
import 'react-big-calendar/lib/css/react-big-calendar.css';
import moment from 'moment';
// import type { Event as CalendarEvent } from 'react-big-calendar'
// import {momentLocalizer} from 'react-big-calendar';
import { format, getDay, parse, startOfWeek } from 'date-fns'
import { enUS } from 'date-fns/locale'

import { useDrop } from 'react-dnd';
import AddTodoFormHOC from './hoc/AddTodoFormHoc';
import { useStore } from '../../context/storeProvider';
import { useNavigate } from 'react-router-dom';
import FormikForm from './forms/formik-add-todo';
import AddTodoForm from './forms/add-todo-form';

const localizer = dateFnsLocalizer({
  format,
  parse,
  startOfWeek,
  getDay,
  locales: { 'en-US': enUS },
})

// const localizer = momentLocalizer(moment);
const DnDCalendar = withDragAndDrop(Calendar);

function todo(props: any) {

  const [view, setView] = useState<View>('week');
  const [date, setDate] = useState(new Date())

  const [snackbarOpen, setSnackbarOpen] = useState<boolean>(false);
  const [alertText, setAlertText] = useState<string | null>('');
  const [alertSeverity, setAlertSeverity] = useState<'success' | 'error'>('success');
  const { todoStore, userStore } = useStore();
  const [eventInfo, setEventInfo] = useState<CalenderInfo>({ selectedDate: '', selectedTime: '' });
  const navigate = useNavigate();


  useEffect(() => {
    if (userStore.sessionUser) {
      navigate('/');
      todoStore.getTodo();
    } else {
      navigate('/login');
    }
  }, [userStore.sessionUser]);

  function handleComplete(id: number, completed: boolean) {
    todoStore.completedTodo(id, completed);
    setSnackbarOpen(true);
    setAlertText('Todo completed successfully');
    setAlertSeverity('success');
  }

  function handleDelete(id: number) {
    todoStore.deleteTodo(id);
    setSnackbarOpen(true);
    setAlertText('Todo Deleted successfully');
    setAlertSeverity('success');
  }

  function handleEdit(id: number) {
    todoStore.editTodo(id);
    setSnackbarOpen(true);
    setAlertText('edit clicked');
    setAlertSeverity('success');
  }
  const [{ isOver }, dropRef] = useDrop({
    accept: 'todos',
    drop: (item: ITodo) => {
      if (!item?.id) return;
      todoStore.editTodo(item.id);
    },

    collect: (monitor) => ({
      isOver: monitor.isOver(),
    })
  })

  function handleCalendarClick(event: any) {
    const date = new Date(event.start);
    const formattedDate = moment(date).format('YYYY-MM-DD');
    const formattedTime = moment(date).format('HH:mm');

    setEventInfo({
      selectedDate: formattedDate,
      selectedTime: formattedTime,
    });
    props.addTodoFormToggler()
  }


  const handleSubmitForm = async (formData: { todo: string; startTime: string; endTime: string }) => {
    const start = new Date(`${eventInfo.selectedDate}T${formData.startTime}`);
    const end = new Date(`${eventInfo.selectedDate}T${formData.endTime}`);
    if (!formData.todo?.trim() || formData.todo.length<=3) {
      setAlertText("todo is empty or has less than 3 characters!");
      setAlertSeverity("error");
      setSnackbarOpen(true);
      props.addTodoFormToggler();
      return;
    }

    const newTodo: ITodo = {
      id: Date.now(),
      todo: formData.todo,
      startTime: start,
      endTime: end,
      completed: false,
      userId: (`userStore.sessionUser`)
    };
    await todoStore.addTodo([newTodo]);

    if (todoStore.todoStore.isError) {
      setAlertSeverity("error");
      setAlertText(todoStore.todoStore.isError);
      setSnackbarOpen(true);
      props.addTodoFormToggler();
      // console.log("there 1");
      return;
    }
    if (todoStore.todoStore.isSuccess) {
      console.log(todoStore.todoStore.isSuccess);
      console.log(todoStore.todoStore.isError, "error");
      setAlertSeverity("success");
      setAlertText("Task added successfully");
      setSnackbarOpen(true);
      // console.log("there");
    }
    props.addTodoFormToggler();
    setEventInfo({ selectedDate: '', selectedTime: '' });

  }



  function handleCloseForm() {
    props.addTodoFormToggler()
    setEventInfo({ selectedDate: '', selectedTime: '' });
  }

  function handleEventDrop({ event, start, end }: any) {
    const updatedTodo = {
      ...event,
      startTime: start,
      endTime: end,
    };
    if (end <= start) {
      end.setDate(end.getDate() + 1);
      setAlertText("existing task on that time");
      setAlertSeverity("error");
      setSnackbarOpen(true);
      return;
    }
    if (todoStore.todoStore.isError) {
      setAlertSeverity("error");
      setAlertText(todoStore.todoStore.isError);
      setSnackbarOpen(true);
      return;
    }
    todoStore.editTodo(event.id);
    todoStore.addTodo([updatedTodo]);
    setAlertText('Todo updated via drag & drop');
    setAlertSeverity('success');
    setSnackbarOpen(true);
  }


  return (
    <div className='container-fluid d-flex flex-column vh-100 p-0'>
      {props.showTodoFormPopup && <AddTodoForm handleSubmitForm={handleSubmitForm} handleCloseForm={handleCloseForm} eventInfo={eventInfo} />}
      <div className='w-100 h-50 d-flex flex-column flex-md-row justify-content-start align-items-center bg-light gap-3 p-3'>
        <div className="h-100 w-100 w-md-50 d-flex flex-column justify-content-start align-items-center bg-secondary gap-3 p-3 rounded">
          <h1 className="text-white">Todo List</h1>
          <div className='w-100 d-flex flex-column gap-3 overflow-auto'>
            {todoStore.todos.map((todo) => (
              <TodoComponent key={todo.id} {...todo} handleDelete={handleDelete} handleComplete={handleComplete} handleEdit={handleEdit} startTime={todo.startTime || new Date()} endTime={todo.endTime || new Date()} />
            ))}
          </div>
        </div>

        <div className="h-100 w-100 w-md-50 d-flex flex-column justify-content-start align-items-center bg-light gap-2 p-2 overflow-auto"
          ref={(node: HTMLDivElement | null) => { dropRef(node); }}
          style={{ border: isOver ? '2px dashed #0d6efd' : undefined }}
        >
          <div className='d-flex justify-content-between '>
            <h1>Enter Your Todo</h1>
            <Button
              variant='contained'
              sx={{
                height: '40px',
                width: '80px""',
                marginLeft: "50px",
                backgroundColor: 'slategray',
              }}
              onClick={() => {
                userStore.logout();
                navigate('/login');
              }}
            >
              Logout
            </Button>
          </div>

          <FormikForm />
          <Snackbar
            open={snackbarOpen}
            autoHideDuration={3000}
            onClose={() => setSnackbarOpen(false)}
            anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
          >
            <Alert severity={alertSeverity} sx={{ width: '100%' }}>
              {alertText}
            </Alert>
          </Snackbar>
          <h4 className='md-5'>Drag Todo Here </h4>
        </div>
      </div>

      <div className="w-100 h-50 d-flex flex-column justify-content-start align-items-center bg-light gap-3 p-3">
        <h1>Your Events</h1>
        <DnDCalendar selectable
          localizer={localizer}
          events={todoStore.todos.map(todo => ({
            id: todo.id,
            title: todo.todo,
            start: new Date(todo.startTime),
            end: new Date(todo.endTime),
          }))}
          startAccessor={(event: object) => (event as { start: Date }).start}
          endAccessor={(event: object) => (event as { end: Date }).end}
          view={view}
          onView={(v) => setView(v)}
          // defaultView="week"
          // defaultDate={new Date()}
          date={date}
          onNavigate={(d) => setDate(d)}
          views={['month', 'week', 'day', 'agenda']}
          style={{
            height: 400,
            width: '100%',
            borderRadius: '8px',
            backgroundColor: '#fff',
            padding: '10px',
            boxShadow: '0 0 8px rgba(0,0,0,0.1)',
          }}
          eventPropGetter={(event) => {
            const matched = todoStore.todos.find(t => t.id === (event as ITodo).id);
            return {
              style: {
                backgroundColor: matched?.completed ? '#6c757d' : '#007bff',
                color: 'white',
                borderRadius: '5px',
                padding: '6px 10px',
                fontSize: '12px',
                opacity: matched?.completed ? 0.6 : 1,
              },
            };
          }}
          onSelectSlot={(slotInfo) => {
            const now = new Date();
            const isPast = slotInfo.start < new Date(now.getFullYear(), now.getMonth(), now.getDate());
            if (isPast) {
              setAlertText('Selected time is in the past');
              setAlertSeverity('error');
              setSnackbarOpen(true);
              return;
            }
            handleCalendarClick(slotInfo);
          }}
          onEventDrop={handleEventDrop}
          resizable
          onEventResize={handleEventDrop}
          dayPropGetter={(date) => {
            const now = new Date();
            const isPast = date < new Date(now.getFullYear(), now.getMonth(), now.getDate());
            if (isPast) {
              return {
                style: {
                  backgroundColor: 'rgba(var(--bs-secondary-rgb), var(--bs-bg-opacity))',
                  cursor: 'not-allowed',
                },
              };
            }
            return {};
          }}

        />

      </div>

    </div>
  );
}


export default AddTodoFormHOC(observer(todo))
