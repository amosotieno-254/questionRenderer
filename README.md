## How it works

The flow is:
1. `App.jsx` passes a `questions` array and an `onSubmit` handler to `QuestionRenderer`
2. `QuestionRenderer` renders the right input for each question type
3. Fields validate individually on blur
4. On submit all fields validate at once — if everything passes, `onSubmit(answers)` fires
5. `App.jsx` receives the answers object and shows a success screen

## How to run

```bash
npm install
npm run dev
```

## How to run tests

```bash
npm run test
```

Tests use Vitest with jsdom to simulate a browser environment. The setup file lives at `tests/setup.js`.

## Usage

```jsx
import QuestionRenderer, { sampleQuestions } from './components/QuestionRenderer';

function App() {
  const handleSubmit = (answers) => {
    console.log(answers);
  };

  return (
    <QuestionRenderer
      questions={sampleQuestions}
      onSubmit={handleSubmit}
      allowPasting={true}
    />
  );
}
```

## Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `questions` | `Question[]` | required | Array of question config objects |
| `onSubmit` | `(answers) => void` | required | Called with all answers when the form passes validation |
| `allowPasting` | `boolean` | `true` | Set to `false` to block paste in all text inputs |

## Question schema

Each object in the `questions` array has this shape:

```js
{
  id: 'email',           // unique key, used as the answer map key
  type: 'text',          // input type 
  label: 'Email',        
  inputType: 'email',    // (text only) maps to the HTML input type attribute
  options: [...],        // (select / radio / checkbox) array of { value, label }
  validation: {
    required: true,
    minLength: 10,       // text / textarea only
    maxLength: 200,      // text / textarea only
    pattern: '^\\S+@',  // text / textarea only — JS regex string
    message: '...',      // overrides all default error messages for this field
  }
}
```

## inputType (text fields only)

When `type` is `"text"`, pass `inputType` to change the underlying HTML input type. This gives the browser native validation hints and the right mobile keyboard:

| `inputType` | Use for |
|-------------|---------|
| `"text"` | Plain text (default) |
| `"email"` | Email addresses |
| `"tel"` | Phone numbers |
| `"number"` | Numeric values |
| `"password"` | Masked input |
| `"url"` | Web addresses |

## Supported field types

| `type` | Renders | Notes |
|--------|---------|-------|
| `text` | `<input>` | Use `inputType` to specialise |
| `textarea` | `<textarea>` | Supports `minLength` / `maxLength` |
| `select` | `<select>` dropdown | Requires `options` array |
| `radio` | Radio button group inside a `<fieldset>` | Requires `options` array |
| `checkbox` | Checkbox group inside a `<fieldset>` | Answer is always an array |

## Answer format

`onSubmit` receives a flat object keyed by each question's `id`:

```js
{
  name: 'Jane Doe',
  email: 'jane@example.com',
  phone: '+254 712 345 678',
  bio: 'Frontend developer based in Nairobi.',
  country: 'ke',
  position: 'software_developer',
  education: 'bachelors',
  gender: 'female',
  skills: ['javascript', 'react'],  // checkbox fields are always arrays
}
```

## Validation rules

| Rule | Applies to | Description |
|------|-----------|-------------|
| `required` | all types | Fails if empty string or empty array (checkbox) |
| `minLength` | `text`, `textarea` | Fails if value is shorter than the given length |
| `maxLength` | `text`, `textarea` | Fails if value exceeds the given length |
| `pattern` | `text`, `textarea` | Fails if value does not match the regex string |
| `message` | all types | Overrides the default error text for every rule on that field |

Errors show on blur per field and across all fields on submit. The submit button stays disabled until every field passes.

## Accessibility

Every field with an error sets `aria-invalid="true"` and links to its error message via `aria-describedby`. Radio and checkbox groups use `<fieldset>` and `<legend>` so screen readers announce the group label correctly.

## Sample questions

A ready-made `sampleQuestions` array is exported from `QuestionRenderer.jsx` and used in `App.jsx` for the demo. It covers all supported field types — name, email, phone (text), bio (textarea), country, position, education (select), gender (radio), and skills (checkbox).