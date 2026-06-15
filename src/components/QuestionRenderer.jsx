import { useState, useEffect, useCallback } from 'react';
import './QuestionRenderer.css';

function QuestionRenderer({ questions, onSubmit, allowPasting = true }) {
  const [answers, setAnswers] = useState({});
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});

  useEffect(() => {
    const initial = {};
    questions.forEach((q) => {
      initial[q.id] = q.type === 'checkbox' ? [] : '';
    });
    setAnswers(initial);
  }, [questions]);

  const validateField = useCallback((question, value) => {
    const v = question.validation;
    if (!v) return '';

    if (v.required) {
      if (question.type === 'checkbox') {
        if (!value || value.length === 0) return v.message || `${question.label} is required`;
      } else {
        if (!value || value.trim() === '') return v.message || `${question.label} is required`;
      }
    }

    if ((question.type === 'text' || question.type === 'textarea') && value) {
      if (v.minLength && value.length < v.minLength) {
        return v.message || `Minimum ${v.minLength} characters required`;
      }
      if (v.maxLength && value.length > v.maxLength) {
        return v.message || `Maximum ${v.maxLength} characters allowed`;
      }
      if (v.pattern && !new RegExp(v.pattern).test(value)) {
        return v.message || 'Invalid format';
      }
    }

    return '';
  }, []);

  const validateAll = useCallback(() => {
    const newErrors = {};
    let valid = true;
    questions.forEach((q) => {
      const err = validateField(q, answers[q.id] || '');
      if (err) {
        newErrors[q.id] = err;
        valid = false;
      }
    });
    setErrors(newErrors);
    return valid;
  }, [questions, answers, validateField]);

  const handleChange = (id, value, type) => {
    setAnswers((prev) => {
      let newValue;
      if (type === 'checkbox') {
        const current = prev[id] || [];
        if (value.checked) {
          newValue = [...current, value.value];
        } else {
          newValue = current.filter((v) => v !== value.value);
        }
      } else {
        newValue = value;
      }
      return { ...prev, [id]: newValue };
    });
  };

  const handleBlur = (id) => {
    setTouched((prev) => ({ ...prev, [id]: true }));
    const q = questions.find((q) => q.id === id);
    if (q) {
      setErrors((prev) => ({
        ...prev,
        [id]: validateField(q, answers[id] || ''),
      }));
    }
  };

  const handlePaste = (e) => {
    if (!allowPasting) e.preventDefault();
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const allTouched = {};
    questions.forEach((q) => (allTouched[q.id] = true));
    setTouched(allTouched);
    if (validateAll()) {
      onSubmit(answers);
    }
  };

  const isFormValid = () => {
    return questions.every((q) => !validateField(q, answers[q.id] || ''));
  };

  const renderField = (q) => {
    const { id, label, type, options, inputType } = q;
    const value = answers[id] || '';
    const error = errors[id];
    const showError = touched[id] && error;

    switch (type) {
      case 'text':
        return (
          <div className="question-group" key={id}>
            <label htmlFor={id} className="question-label">
              {label} <span className="required">*</span>
            </label>
            <input
              type={inputType || 'text'}
              id={id}
              name={id}
              value={value}
              onChange={(e) => handleChange(id, e.target.value)}
              onBlur={() => handleBlur(id)}
              onPaste={handlePaste}
              className={`question-input${showError ? ' input-error' : ''}`}
              aria-invalid={showError ? 'true' : 'false'}
              aria-describedby={showError ? `${id}-error` : undefined}
            />
            {showError && <div id={`${id}-error`} className="error-message" role="alert">{error}</div>}
          </div>
        );

      case 'textarea':
        return (
          <div className="question-group" key={id}>
            <label htmlFor={id} className="question-label">
              {label} <span className="required">*</span>
            </label>
            <textarea
              id={id}
              name={id}
              value={value}
              onChange={(e) => handleChange(id, e.target.value)}
              onBlur={() => handleBlur(id)}
              onPaste={handlePaste}
              rows={5}
              className={`question-textarea${showError ? ' input-error' : ''}`}
              aria-invalid={showError ? 'true' : 'false'}
              aria-describedby={showError ? `${id}-error` : undefined}
            />
            {showError && <div id={`${id}-error`} className="error-message" role="alert">{error}</div>}
          </div>
        );

      case 'select':
        return (
          <div className="question-group" key={id}>
            <label htmlFor={id} className="question-label">
              {label} <span className="required">*</span>
            </label>
            <select
              id={id}
              name={id}
              value={value}
              onChange={(e) => handleChange(id, e.target.value)}
              onBlur={() => handleBlur(id)}
              className={`question-select${showError ? ' input-error' : ''}`}
              aria-invalid={showError ? 'true' : 'false'}
              aria-describedby={showError ? `${id}-error` : undefined}
            >
              {options?.map((opt) => (
                <option key={opt.value} value={opt.value}>{opt.label}</option>
              ))}
            </select>
            {showError && <div id={`${id}-error`} className="error-message" role="alert">{error}</div>}
          </div>
        );

      case 'radio':
        return (
          <fieldset key={id} className={`question-group radio-group${showError ? ' group-error' : ''}`}>
            <legend className="question-label">
              {label} <span className="required">*</span>
            </legend>
            <div className="options-group">
              {options?.map((opt) => (
                <div key={opt.value} className="option-item">
                  <input
                    type="radio"
                    id={`${id}-${opt.value}`}
                    name={id}
                    value={opt.value}
                    checked={value === opt.value}
                    onChange={(e) => handleChange(id, e.target.value)}
                    onBlur={() => handleBlur(id)}
                    aria-invalid={showError ? 'true' : 'false'}
                    aria-describedby={showError ? `${id}-error` : undefined}
                  />
                  <label htmlFor={`${id}-${opt.value}`} className="option-label">{opt.label}</label>
                </div>
              ))}
            </div>
            {showError && <div id={`${id}-error`} className="error-message" role="alert">{error}</div>}
          </fieldset>
        );

      case 'checkbox':
        return (
          <fieldset key={id} className={`question-group checkbox-group${showError ? ' group-error' : ''}`}>
            <legend className="question-label">
              {label} <span className="required">*</span>
            </legend>
            <div className="options-group">
              {options?.map((opt) => (
                <div key={opt.value} className="option-item">
                  <input
                    type="checkbox"
                    id={`${id}-${opt.value}`}
                    name={`${id}-${opt.value}`}
                    value={opt.value}
                    checked={value.includes(opt.value)}
                    onChange={(e) =>
                      handleChange(id, { checked: e.target.checked, value: opt.value }, 'checkbox')
                    }
                    onBlur={() => handleBlur(id)}
                    aria-invalid={showError ? 'true' : 'false'}
                    aria-describedby={showError ? `${id}-error` : undefined}
                  />
                  <label htmlFor={`${id}-${opt.value}`} className="option-label">{opt.label}</label>
                </div>
              ))}
            </div>
            {showError && <div id={`${id}-error`} className="error-message" role="alert">{error}</div>}
          </fieldset>
        );

      default:
        return null;
    }
  };

  return (
    <form onSubmit={handleSubmit} className="question-renderer-form" noValidate>
      <div className="questions-container">
        {questions.map((q) => renderField(q))}
      </div>
      <div className="form-actions">
        <button type="submit" className="submit-button" disabled={!isFormValid()}>
          Submit
        </button>
      </div>
    </form>
  );
}

export const sampleQuestions = [
  {
    id: 'name',
    type: 'text',
    label: 'Full Name',
    validation: { required: true, message: 'Name is required' },
  },
  {
    id: 'email',
    type: 'text',
    inputType: 'email',
    label: 'Email Address',
    validation: {
      required: true,
      pattern: '^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$',
      message: 'Please enter a valid email address',
    },
  },
  {
    id: 'phone',
    type: 'text',
    inputType: 'tel',
    label: 'Phone Number',
    validation: {
      required: true,
      pattern: '^[0-9+\\s]{7,15}$',
      message: 'Please enter a valid phone number',
    },
  },
  {
    id: 'bio',
    type: 'textarea',
    label: 'Short Bio',
    validation: { required: true, minLength: 10, message: 'Bio must be at least 10 characters' },
  },
  {
    id: 'country',
    type: 'select',
    label: 'Country',
    options: [
      { value: '', label: 'Select a country' },
      { value: 'ke', label: 'Kenya' },
      { value: 'ug', label: 'Uganda' },
      { value: 'tz', label: 'Tanzania' },
      { value: 'us', label: 'united state'},
    ],
    validation: { required: true, message: 'Please select a country' },
  },
  {
    id: 'position',
    type: 'select',
    label: 'Position Applied For',
    options: [
      { value: '', label: 'Select a position' },
      { value: 'software_developer', label: 'Software Developer' },
      { value: 'ui_ux_designer', label: 'UI/UX Designer' },
      { value: 'data_analyst', label: 'Data Analyst' },
      { value: 'project_manager', label: 'Project Manager' },
      { value: 'qa_engineer', label: 'QA Engineer' },
    ],
    validation: { required: true, message: 'Please select a position' },
  },
  {
    id: 'education',
    type: 'select',
    label: 'Education Level',
    options: [
      { value: '', label: 'Select education level' },
      { value: 'high_school', label: 'High School' },
      { value: 'diploma', label: 'Diploma' },
      { value: 'bachelors', label: "Bachelor's Degree" },
      { value: 'masters', label: "Master's Degree" },
    ],
    validation: { required: true, message: 'Please select your education level' },
  },
  {
    id: 'gender',
    type: 'radio',
    label: 'Gender',
    options: [
      { value: 'male', label: 'Male' },
      { value: 'female', label: 'Female' },
      { value: 'other', label: 'Other' },
    ],
    validation: { required: true, message: 'Please select a gender' },
  },
  {
    id: 'skills',
    type: 'checkbox',
    label: 'Skills',
    options: [
      { value: 'javascript', label: 'JavaScript' },
      { value: 'python', label: 'Python' },
      { value: 'react', label: 'React' },
    ],
    validation: { required: true, message: 'Select at least one skill' },
  },
];

export default QuestionRenderer;