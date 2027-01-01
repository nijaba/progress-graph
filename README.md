# progress-graph

Drawing code for the interactive progress graph that the `progress-graph` Claude skill posts in chat: a compact list with one line per task (name, a thin bar with one block per step, steps done, what is happening now, a link), with filters, a look-back slider, and rows that open to show what comes next, what the task waits for and each step.

It was first kept in [nijaba/TaskMenu](https://github.com/nijaba/TaskMenu) (commit 883f255) and moved here so it can change on its own.

## Use

Set the data in `window.PG`, add `<div id="g"></div>`, then load the file. Pin a commit so the drawing never changes under an old message:

```html
<div id="g">Loading the drawing…</div>
<script>window.PG={now:'2026-01-31T14:30', last:'2026-01-31T14:00', place:'New York', needs:'', since:'',
 tasks:[{n:'Task name', u:'https://example.com', now:'What is happening', next:'What follows',
  s:[['d','Finished step','14:10'],['n','Step in progress'],['t','Step to do']]}]};
{const s=document.createElement('script');
s.src='https://cdn.jsdelivr.net/gh/nijaba/progress-graph@<commit>/progress-graph.js';
document.body.append(s)}</script>
```

The data format is described at the top of `progress-graph.js`. Step states: `d` done, `n` in progress, `y` needs you, `t` to do. `#g` must be a block with a definite width (it sizes its layout from its own width). The page must define the host's CSS variables (`--text-primary`, `--border`, `--surface-1`, …).

The file holds no task data: keep all of it in `window.PG`.

## License

GPL-3.0, as in TaskMenu, where this code started.
