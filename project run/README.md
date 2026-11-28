# StudySignal

A Student Performance Predictor mini-project built with HTML, CSS, and vanilla JavaScript. It runs offline, has no dependencies, and sends no data to a server.

## Run locally

1. Extract the ZIP, if you downloaded the archive.
2. Open a terminal in the **student-performance-predictor** folder.
3. Run `python -m http.server 8000 --bind 127.0.0.1` (use `py` in place of `python` on Windows if needed).
4. Open <http://127.0.0.1:8000> in your browser. Press Ctrl+C in the terminal to stop the server.

You can also open **index.html** directly to try the calculator. Use the local server for consistent browser storage. Continue using the same browser profile and address to see previously saved predictions.

## Try it

The form starts with sample inputs. Select **Calculate prediction** to see and save **82.4 / 100, Grade A**. Try changing the recent test score from 84% to 94%. The predicted score increases by 3.0 points. Choose a saved result to restore its inputs, or **Clear history** to remove saved entries after confirming. **Load sample** restores the example without saving it.

## Scoring model

| Factor | Points available | Input for full points |
| --- | ---: | --- |
| Attendance | 15 | 100% |
| Weekly study time | 10 | 15 hours or more |
| Past marks | 25 | 100% |
| Assignment completion | 15 | 100% |
| Recent test scores | 30 | 100% |
| Class participation | 5 | 10 out of 10 |

For each factor, the app divides the input by the full-credit value, caps the result at 1, and multiplies by the point weight. It adds the contributions and rounds to one decimal place before assigning a grade. Minimums are A+ 90, A 80, B 70, C 60, D 50, and F 0. The insights rank factors by how many model points remain available.

The weights are illustrative assumptions for a mini-project. The model has no training dataset or measured accuracy. History keeps the 30 latest submissions in browser storage.

## Source files

- **index.html** contains the page structure.
- **styles.css** contains the design and responsive layouts.
- **model.js** defines factors, scoring, and grade thresholds.
- **app.js** handles form controls, charts, insights, and saved history.
