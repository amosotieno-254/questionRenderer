import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent, act } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import QuestionRenderer from '../src/components/QuestionRenderer/QuestionRenderer';

const qText = [
  {
    id: 'name',
    label: 'Name',
    type: 'text',
    validation: { required: true, message: 'Name required' },
  },
];

const qTextarea = [
  {
    id: 'bio',
    label: 'Bio',
    type: 'textarea',
    validation: { required: true, message: 'Bio required' },
  },
];

const qSelect = [
  {
    id: 'country',
    label: 'Country',
    type: 'select',
    options: [
      { value: '', label: 'Select' },
      { value: 'us', label: 'US' },
    ],
    validation: { required: true, message: 'Country required' },
  },
];

const qRadio = [
  {
    id: 'gender',
    label: 'Gender',
    type: 'radio',
    options: [
      { value: 'm', label: 'Male' },
      { value: 'f', label: 'Female' },
    ],
    validation: { required: true, message: 'Gender required' },
  },
];

const qCheckbox = [
  {
    id: 'skills',
    label: 'Skills',
    type: 'checkbox',
    options: [
      { value: 'js', label: 'JS' },
      { value: 'css', label: 'CSS' },
    ],
    validation: { required: true, message: 'Select a skill' },
  },
];

const allQuestions = [...qText, ...qTextarea, ...qSelect, ...qRadio, ...qCheckbox];

describe('QuestionRenderer', () => {
  it('renders text input', () => {
    render(<QuestionRenderer questions={qText} onSubmit={() => {}} />);
    expect(screen.getByLabelText('Name')).toBeInTheDocument();
  });

  it('renders textarea', () => {
    render(<QuestionRenderer questions={qTextarea} onSubmit={() => {}} />);
    expect(screen.getByLabelText('Bio').tagName).toBe('TEXTAREA');
  });

  it('renders select with options', () => {
    render(<QuestionRenderer questions={qSelect} onSubmit={() => {}} />);
    expect(screen.getByLabelText('Country').tagName).toBe('SELECT');
    expect(screen.getAllByRole('option')).toHaveLength(2);
  });

  it('renders radio buttons', () => {
    render(<QuestionRenderer questions={qRadio} onSubmit={() => {}} />);
    expect(screen.getAllByRole('radio')).toHaveLength(2);
  });

  it('renders checkboxes', () => {
    render(<QuestionRenderer questions={qCheckbox} onSubmit={() => {}} />);
    expect(screen.getAllByRole('checkbox')).toHaveLength(2);
  });

  it('submit disabled when text empty', () => {
    render(<QuestionRenderer questions={qText} onSubmit={() => {}} />);
    expect(screen.getByRole('button')).toBeDisabled();
  });

  it('submit disabled when textarea empty', () => {
    render(<QuestionRenderer questions={qTextarea} onSubmit={() => {}} />);
    expect(screen.getByRole('button')).toBeDisabled();
  });

  it('submit disabled when select empty', () => {
    render(<QuestionRenderer questions={qSelect} onSubmit={() => {}} />);
    expect(screen.getByRole('button')).toBeDisabled();
  });

  it('submit disabled when radio empty', () => {
    render(<QuestionRenderer questions={qRadio} onSubmit={() => {}} />);
    expect(screen.getByRole('button')).toBeDisabled();
  });

  it('submit disabled when checkbox empty', () => {
    render(<QuestionRenderer questions={qCheckbox} onSubmit={() => {}} />);
    expect(screen.getByRole('button')).toBeDisabled();
  });

  it('shows error on blur', async () => {
    const user = userEvent.setup();
    render(<QuestionRenderer questions={qText} onSubmit={() => {}} />);
    await act(async () => {
      await user.click(screen.getByLabelText('Name'));
      await user.tab();
    });
    expect(screen.getByRole('alert')).toHaveTextContent('Name required');
  });

  it('enables submit when all valid', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    render(<QuestionRenderer questions={allQuestions} onSubmit={onSubmit} />);
    await act(async () => {
      await user.type(screen.getByLabelText('Name'), 'John');
      await user.type(screen.getByLabelText('Bio'), 'Some long bio here');
      await user.selectOptions(screen.getByLabelText('Country'), 'us');
      await user.click(screen.getByLabelText('Male'));
      await user.click(screen.getByLabelText('JS'));
    });
    await act(async () => {
      await user.click(screen.getByRole('button'));
    });
    expect(onSubmit).toHaveBeenCalled();
  });

  it('submits correct answer structure', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    render(<QuestionRenderer questions={allQuestions} onSubmit={onSubmit} />);
    await act(async () => {
      await user.type(screen.getByLabelText('Name'), 'Alice');
      await user.type(screen.getByLabelText('Bio'), 'A long enough bio text here');
      await user.selectOptions(screen.getByLabelText('Country'), 'us');
      await user.click(screen.getByLabelText('Female'));
      await user.click(screen.getByLabelText('JS'));
      await user.click(screen.getByLabelText('CSS'));
    });
    await act(async () => {
      await user.click(screen.getByRole('button'));
    });

    const data = onSubmit.mock.calls[0][0];
    expect(data.name).toBe('Alice');
    expect(data.bio).toBe('A long enough bio text here');
    expect(data.country).toBe('us');
    expect(data.gender).toBe('f');
    expect(data.skills).toEqual(['js', 'css']);
  });

  it('blocks paste when allowPasting false', () => {
    render(<QuestionRenderer questions={qText} onSubmit={() => {}} allowPasting={false} />);
    const input = screen.getByLabelText('Name');
    const event = new Event('paste', { bubbles: true, cancelable: true });
    const spy = vi.spyOn(event, 'preventDefault');
    fireEvent(input, event);
    expect(spy).toHaveBeenCalled();
  });

  it('allows paste when allowPasting true', () => {
    render(<QuestionRenderer questions={qText} onSubmit={() => {}} allowPasting={true} />);
    const input = screen.getByLabelText('Name');
    const event = new Event('paste', { bubbles: true, cancelable: true });
    const spy = vi.spyOn(event, 'preventDefault');
    fireEvent(input, event);
    expect(spy).not.toHaveBeenCalled();
  });
});