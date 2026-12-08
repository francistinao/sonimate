import { Link } from 'react-router';
import { CodeBlock } from '../components/code-block.tsx';
import { Prose } from './guides.tsx';

function AudioSetup() {
  return (
    <p>
      These calls make no sound until audio is set up. Call <code>configureAudio()</code> once when
      your app starts; intents do it for you. See{' '}
      <Link to="/docs/installation#turn-on-sound">Turn on sound</Link>.
    </p>
  );
}

export function MotionWithSoundPage() {
  return (
    <Prose>
      <p>
        <code>animate(element, keyframes, options)</code> moves anything you point it at: styles,
        CSS variables, SVG attributes or plain objects. Add a <code>sound</code> option and the
        sounds are scheduled from the motion itself, so they land on the frame they belong to, even
        when you change the transition.
      </p>
      <h2>The sound bindings</h2>
      <ul>
        <li>
          <code>start</code> plays as the motion sets off, <code>settle</code> as it comes to rest.
        </li>
        <li>
          <code>
            at: [{'{'} progress, cue {'}'}]
          </code>{' '}
          plays at a point in the motion's progress.
        </li>
        <li>
          <code>
            cross: {'{'} values, cue {'}'}
          </code>{' '}
          plays each time the value passes a threshold, in either direction.
        </li>
        <li>
          <code>impact</code> plays at each spring overshoot, softer each time.
        </li>
        <li>
          <code>
            follow: {'{'} sound: 'friction' {'}'}
          </code>{' '}
          plays continuously, shaped by speed.
        </li>
      </ul>
      <p>
        Switch the bindings above and watch the dots on the curve: each one is a moment that sounds.
        Drag the handle and the dots move with the spring.
      </p>
      <h2>Following the motion's speed</h2>
      <p>
        <code>follow</code> plays a continuous sound shaped by the animation's own speed: it rises
        as the motion speeds up and fades as it comes to rest. For motion a finger drives, set the
        level yourself with <code>followLive</code>, as the{' '}
        <Link to="/docs/gestures">Gestures</Link> page shows.
      </p>
      <CodeBlock
        language="ts"
        code={`animate(sheet, { translate: ['0px 0px', '0px 320px'] }, {
  transition: 'snappy',
  sound: { follow: { sound: 'friction' }, settle: 'drop' },
});`}
      />
      <h2>In React and Vue</h2>
      <p>
        <code>useAnimate()</code> gives you a ref and an <code>animate</code> bound to it. It stops
        anything still running when the element goes away. In Svelte, Solid and plain scripts, call{' '}
        <code>animate</code> with the element.
      </p>
      <AudioSetup />
    </Prose>
  );
}

export function CustomEffectsPage() {
  return (
    <Prose>
      <p>
        The 32 built-in effects are plain records. Write your own with the same shape and run it
        with <code>runEffect(element, effect)</code>. Running another effect on the same element
        stops the first one and its pending sounds.
      </p>
      <h2>The record</h2>
      <ul>
        <li>
          <code>kind</code> is <code>'enter'</code>, <code>'exit'</code> or <code>'attention'</code>
          . Enter and exit effects take the values to come from or go to, and an optional{' '}
          <code>rest</code>.
        </li>
        <li>
          <code>values</code> are the keyframes, <code>transition</code> is how it moves.
        </li>
        <li>
          <code>sound</code> is a list of cues, each with an optional <code>atSeconds</code>,{' '}
          <code>gainDb</code> and <code>travel</code>.
        </li>
      </ul>
      <h2>Enter and exit in each framework</h2>
      <p>
        React and Solid take your records in <code>{'<Presence enter={...} exit={...}>'}</code>.
        Svelte takes them in{' '}
        <code>
          in:enter={'{'}record{'}'}
        </code>{' '}
        and{' '}
        <code>
          out:exit={'{'}record{'}'}
        </code>
        . Vue passes them to{' '}
        <code>
          presenceHooks({'{'} enter, exit {'}'})
        </code>
        .
      </p>
      <h2>From HTML</h2>
      <p>
        <code>data-sonimate="effect"</code> runs only the built-in effects, found by name. For a
        record of your own, call <code>runEffect</code> from a module script, as the HTML tab shows.
        Named custom intents with <code>defineIntent</code> come next. Until then, the{' '}
        <Link to="/docs/effects">built-in effects</Link> cover the attribute route.
      </p>
    </Prose>
  );
}

export function SequencesPage() {
  return (
    <Prose>
      <p>
        <code>sequence(segments)</code> from <code>sonimate/sequence</code> plays several animations
        on one timeline. Each segment is <code>[target, keyframes, options]</code>, and its options
        take the same <code>transition</code> and <code>sound</code> as <code>animate</code>, so
        every step can carry its own cue.
      </p>
      <h2>Placing segments</h2>
      <ul>
        <li>
          With no <code>at</code>, a segment starts when the one before it ends.
        </li>
        <li>
          A number starts it at that many seconds. <code>'&lt;'</code> starts it with the previous
          segment.
        </li>
        <li>
          <code>'+0.1'</code> and <code>'-0.2'</code> start it after or before the end of the
          timeline so far.
        </li>
        <li>A string on its own adds a label. Later segments can start at that label by name.</li>
      </ul>
      <h2>Stagger</h2>
      <p>
        <code>
          stagger(each, {'{'} from, ease {'}'})
        </code>{' '}
        returns a function of the index and the count. Use it for <code>at</code> to start a wave
        from the first, last or centre item, or from any index.
      </p>
      <p>
        <code>sequence</code> returns <code>starts</code>, <code>finished</code>,{' '}
        <code>stop()</code> and <code>cancel()</code>.
      </p>
      <AudioSetup />
    </Prose>
  );
}

export function ScrollLinkedPage() {
  return (
    <Prose>
      <p>
        <code>scroll(element, keyframes, options)</code> from <code>sonimate/scroll</code> maps a
        scroll position to your keyframes. It returns <code>dispose()</code>.
      </p>
      <h2>Options</h2>
      <ul>
        <li>
          <code>source</code> is the scroller, the window by default.
        </li>
        <li>
          <code>axis</code> is <code>'y'</code> by default, or <code>'x'</code>.
        </li>
        <li>
          <code>range: 'enter-exit'</code> goes from 0 as the element enters the scroller to 1 as it
          leaves. <code>'start-end'</code> follows the whole scroll from top to bottom.
        </li>
      </ul>
      <h2>Sound</h2>
      <p>
        Scroll-linked motion plays no sound: it follows the finger, so a sound would repeat on every
        pass. For snap points with a detent, use the{' '}
        <Link to="/docs/scroll">Scroll &amp; snap</Link> intent.
      </p>
    </Prose>
  );
}

export function GesturesPage() {
  return (
    <Prose>
      <p>
        <code>drag(element, options)</code> from <code>sonimate/gesture</code> gives you the drag
        that the Drag intent is built on, with no sound of its own. Bounds, rubber-band edges,
        momentum and snap points are options. The callbacks are where your reactions go.
      </p>
      <h2>Callbacks</h2>
      <ul>
        <li>
          <code>onStart</code>, <code>onMove</code> and <code>onEnd</code> follow the pointer, with
          the position and velocity.
        </li>
        <li>
          <code>onSettle</code> runs when the momentum and any snap have finished.
        </li>
      </ul>
      <h2>Sound that follows a finger</h2>
      <p>
        <code>
          followLive('friction', {'{'} element {'}'})
        </code>{' '}
        starts a continuous sound and returns <code>set(level)</code> and <code>stop()</code>. Set
        the level from the speed in <code>onMove</code>, stop it in <code>onEnd</code>, and play a
        one-shot such as <code>drop</code> when it settles. The sound pans with the element.
      </p>
      <p>
        For the ready-made version with detents and a drop, use the{' '}
        <Link to="/docs/drag">Drag</Link> intent.
      </p>
      <AudioSetup />
    </Prose>
  );
}

export function IntentsAndMotionPage() {
  return (
    <Prose>
      <p>
        Intents and your own animations mix freely. Tune an intent through its options, turn off its
        motion when something else moves the element, and play any cue on its own.
      </p>
      <h2>Tuning an intent</h2>
      <p>
        Every intent takes a <code>transition</code>, and most take a few values of their own, such
        as <code>scale</code> for Press. Drag the spring above to try one.
      </p>
      <h2>Keeping only the sound</h2>
      <p>
        <code>motion: false</code> keeps the intent's sound and timing and leaves the movement to
        your code. Use it next to framer-motion, which also writes transforms: two libraries
        animating the same property fight over it.
      </p>
      <h2>Sounds on their own</h2>
      <p>
        <code>
          play(cue, {'{'} element, travel {'}'})
        </code>{' '}
        plays any cue from the element's position. <code>travel: 'left'</code> or{' '}
        <code>'right'</code> pans it across, <code>'up'</code> brightens it and <code>'down'</code>{' '}
        darkens it.
      </p>
    </Prose>
  );
}
