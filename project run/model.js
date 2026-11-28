(function () {
  'use strict';

  const factors = [
    { id: 'attendance', label: 'Attendance', short: 'Attendance', unit: '%', max: 100, target: 100, weight: 15, sample: 92, tip: 'Track missed classes and review material from any sessions you miss.' },
    { id: 'study', label: 'Weekly study time', short: 'Study time', unit: 'hrs', max: 168, target: 15, weight: 10, sample: 10, tip: 'Try adding short, regular review sessions across the week.' },
    { id: 'past', label: 'Past marks', short: 'Past marks', unit: '%', max: 100, target: 100, weight: 25, sample: 78, tip: 'Use past marks as a baseline and review the topics that cost you points.' },
    { id: 'assignments', label: 'Assignment completion', short: 'Assignments', unit: '%', max: 100, target: 100, weight: 15, sample: 88, tip: 'Schedule time to finish upcoming assignments and check for any work you can still submit.' },
    { id: 'tests', label: 'Recent test scores', short: 'Tests', unit: '%', max: 100, target: 100, weight: 30, sample: 84, tip: 'Review recent test mistakes and practise similar questions before the next assessment.' },
    { id: 'participation', label: 'Class participation', short: 'Participation', unit: '/ 10', max: 10, target: 10, weight: 5, sample: 8, tip: 'Set a small participation goal, such as asking one question or contributing to a discussion.' }
  ];
  const grades = [
    { min: 90, grade: 'A+', band: 'Excellent' },
    { min: 80, grade: 'A', band: 'Very good' },
    { min: 70, grade: 'B', band: 'Good' },
    { min: 60, grade: 'C', band: 'Satisfactory' },
    { min: 50, grade: 'D', band: 'Developing' },
    { min: 0, grade: 'F', band: 'Needs improvement' }
  ];

  function predict(inputs) {
    const contributions = factors.map(factor => {
      const value = inputs?.[factor.id];
      if (!Number.isFinite(value) || value < 0 || value > factor.max) {
        throw new RangeError('Invalid value for ' + factor.label);
      }
      const share = Math.min(value / factor.target, 1);
      const points = share * factor.weight;
      return { ...factor, share, points, gap: factor.weight - points };
    });
    const total = contributions.reduce((sum, factor) => sum + factor.points, 0);
    const score = Number(total.toFixed(1));
    const { grade, band } = grades.find(level => score >= level.min);
    return { score, grade, band, contributions };
  }

  const model = { factors, grades, predict };
  if (typeof module !== 'undefined') module.exports = model;
  else window.StudySignal = model;
}());
