import React, { useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import {
  ArrowLeft, ArrowRight, BarChart3, CalendarDays, Check, ChevronDown, Clock3,
  Flame, Leaf, MapPin, MessageSquare, Moon, Star, Sun, Sunrise, ThumbsDown,
  ThumbsUp, Utensils, Wheat, X,
} from 'lucide-react';
import { camps, mealStats, menus, periods } from './data';
import chicken from './assets/chicken.webp';
import './style.css';

const storageKey = 'cookhouse-connect-app-v1';
const mealIcons = { breakfast: Sunrise, lunch: Sun, dinner: Moon };
const readState = () => {
  try {
    const state = JSON.parse(localStorage.getItem(storageKey));
    return {
      camp: camps.some(({ id }) => id === state?.camp) ? state.camp : camps[0].id,
      feedback: state?.feedback ?? {},
    };
  } catch {
    return { camp: camps[0].id, feedback: {} };
  }
};

function Brand() {
  return <div className="brand"><span className="brand-mark"><Utensils size={19} /></span><div>Cookhouse<span> Connect</span><small>DINING GUIDE</small></div></div>;
}

function Stars({ value }) {
  return <span className="display-stars" aria-label={value + ' out of 5 stars'}>
    {[1, 2, 3, 4, 5].map((star) => <Star key={star} size={13} aria-hidden="true" fill={star <= Math.round(value) ? 'currentColor' : 'none'} />)}
  </span>;
}

function CampPicker({ dialogRef, camp, onSelect }) {
  return <dialog className="camp-dialog" ref={dialogRef} aria-labelledby="camp-title">
    <div className="dialog-head flex items-center justify-between">
      <span className="icon-box"><MapPin size={20} /></span>
      <form method="dialog"><button className="icon-button" aria-label="Close camp selector"><X size={20} /></button></form>
    </div>
    <h2 id="camp-title">Choose your camp</h2>
    <p>See the sample cookhouse menu for your camp.</p>
    <div className="camp-options grid gap-2">
      {camps.map((item) => <button key={item.id} className="camp-option" onClick={() => onSelect(item.id)} aria-pressed={camp === item.id}>
        <MapPin size={17} /><span><strong>{item.name}</strong><small>{item.location}</small></span>
        {camp === item.id && <Check className="ml-auto" size={17} />}
      </button>)}
    </div>
  </dialog>;
}

function Menu({ dish, period, camp, choosePeriod, stats, openReview }) {
  const photo = camp === 'tekong' && period.id === 'lunch';
  const MealIcon = mealIcons[period.id];

  return <div className="grid gap-4">
    <div className="periods grid grid-cols-3 gap-1" role="group" aria-label="Meal period">
      {periods.map(({ id, name, time }) => {
        const Icon = mealIcons[id];
        return <button key={id} onClick={() => choosePeriod(id)} aria-pressed={id === period.id}>
          <Icon size={20} /><span><strong>{name}</strong><small>{time}</small></span>
        </button>;
      })}
    </div>
    <article className={'dish-hero ' + (photo ? 'featured' : 'plain-dish')} style={photo ? { '--dish-image': `url("${chicken}")` } : undefined}>
      {!photo && <MealIcon className="hero-meal-icon" size={145} strokeWidth={1} aria-hidden="true" />}
      <div className="relative z-10">
        <span className="hero-label"><Clock3 size={13} /> {period.time}</span>
        <h2>{dish.name}</h2>
        <p>{dish.description}</p>
        <div className="flex flex-wrap gap-2">
          <span className="tag"><Leaf size={13} />{dish.tags[0]}</span>
          <span className="tag allergy"><Wheat size={13} />{dish.tags[1]}</span>
        </div>
      </div>
    </article>
    <section className="card nutrition-card">
      <div className="section-heading flex items-center gap-3">
        <span className="icon-box"><Flame size={19} /></span><div><h2>Nutrition per serving</h2><p>Illustrative estimates</p></div>
      </div>
      <dl className="nutrition grid grid-cols-4">
        {['Energy', 'Protein', 'Carbs', 'Fat'].map((label, i) => <div key={label}><dt>{label}</dt><dd>{dish.nutrition[i]} <small>{i === 0 ? 'kcal' : 'g'}</small></dd></div>)}
      </dl>
      <p className="fine">Dietary labels and allergen tags are illustrative.</p>
    </section>
    <section className="card snapshot flex flex-wrap items-center justify-between gap-3">
      <div className="section-heading flex items-center gap-3"><span className="icon-box warm"><Star size={19} /></span><div><h2>What diners think</h2><p>{stats.average.toFixed(1)} / 5 from {stats.count} ratings</p></div></div>
      <button className="text-action" onClick={openReview}>See feedback <ArrowRight size={16} /></button>
    </section>
  </div>;
}

function Vote({ dish, stats, existingVote, onSave }) {
  const [choice, setChoice] = useState(existingVote || '');
  const [status, setStatus] = useState('');

  function submit(event) {
    event.preventDefault();
    if (!choice) return;
    setStatus(onSave({ vote: choice }) ? 'Your vote was saved.' : 'Vote recorded for this session.');
  }

  return <section className="card vote-card">
    <div className="section-heading flex items-center gap-3"><span className="icon-box warm"><ThumbsUp size={19} /></span><div><h2>Meal vote</h2><p>Help shape the menu</p></div></div>
    <p className="vote-question">Would you like this meal on the menu again?</p>
    <div className="meal-chip"><Utensils size={15} /> {dish.name}</div>
    <form onSubmit={submit}>
      <fieldset className="grid gap-2"><legend className="sr-only">Your vote</legend>
        {[['yes', ThumbsUp, 'Yes, bring it back'], ['no', ThumbsDown, 'I’d prefer a change']].map(([value, Icon, label]) => <label key={value} className="choice">
          <Icon size={17} /><strong>{label}</strong><input type="radio" name="vote" value={value} checked={choice === value} onChange={() => setChoice(value)} required />
        </label>)}
      </fieldset>
      <button className="primary w-full" type="submit">{existingVote ? 'Update vote' : 'Submit vote'} <ArrowRight size={16} /></button>
    </form>
    <div className="vote-results">
      <div className="flex justify-between gap-2"><strong>{stats.approval}% voted yes</strong><span>{stats.total} votes</span></div>
      <div className="bar" aria-hidden="true"><span style={{ width: stats.approval + '%' }} /></div>
    </div>
    <p className="fine" role="status">{status || (existingVote ? 'Your vote is recorded.' : '')}</p>
  </section>;
}

function Review({ state, dish, stats, goBack, save }) {
  const [rating, setRating] = useState(state.rating || 0);
  const [comment, setComment] = useState(state.comment || '');
  const [status, setStatus] = useState('');

  function submit(event) {
    event.preventDefault();
    if (!rating) return;
    setStatus(save({ rating, comment: comment.trim() }) ? 'Your review was saved.' : 'Review recorded for this session.');
  }

  return <div className="review-layout grid gap-4">
    <section className="card">
      <button className="text-action back" onClick={goBack}><ArrowLeft size={16} /> Back to menu</button>
      <h2>Rate your meal</h2><p className="support">{dish.name}</p>
      <form onSubmit={submit} className="review-form grid gap-4">
        <fieldset><legend>Your rating</legend>
          <div className="rating-input flex flex-wrap">
            {[1, 2, 3, 4, 5].map((star) => <label key={star} className={star <= rating ? 'selected' : ''}>
              <input type="radio" name="rating" value={star} checked={rating === star} required onChange={() => setRating(star)} aria-label={star + (star === 1 ? ' star' : ' stars')} />
              <Star size={25} fill="currentColor" aria-hidden="true" />
            </label>)}
          </div>
        </fieldset>
        <div><label className="comment-label flex justify-between" htmlFor="comment">Comment <small>Optional</small></label>
          <textarea id="comment" rows="4" value={comment} onChange={(event) => setComment(event.target.value)} maxLength={300} placeholder="What did you think of the meal?" />
          <p className="fine text-right">{comment.length}/300</p>
        </div>
        <button className="primary" type="submit">{state.rating ? 'Update review' : 'Post review'} <ArrowRight size={16} /></button>
        <p className="fine" role="status">{status}</p>
      </form>
    </section>
    <section className="card">
      <h2>Ratings &amp; comments</h2>
      <div className="review-score flex items-center gap-3"><strong>{stats.average.toFixed(1)}</strong><div><Stars value={stats.average} /><p className="fine">{stats.count} ratings</p></div></div>
      {state.comment && <Comment name="You" rating={state.rating} text={state.comment} />}
      <Comment name="Sample diner" rating={4} text={dish.comment} />
    </section>
  </div>;
}

function Comment({ name, rating, text }) {
  return <article className="comment"><div className="flex justify-between gap-2"><strong>{name}</strong><Stars value={rating} /></div><p>{text}</p></article>;
}

function Dashboard({ camp, feedback }) {
  const items = periods.map(({ id, name }) => {
    const dish = menus[camp][id];
    const entry = feedback[camp + '/' + id];
    return { id, name, dish, entry, stats: mealStats(dish, entry) };
  });
  const totals = items.reduce((sum, { stats }) => ({
    votes: sum.votes + stats.total, count: sum.count + stats.count, points: sum.points + stats.points,
  }), { votes: 0, count: 0, points: 0 });
  return <div className="grid gap-4">
    <div className="metrics grid grid-cols-3 gap-2">
      <div className="card"><ThumbsUp size={18} /><strong>{totals.votes}</strong><span>Total votes</span></div>
      <div className="card"><Star size={18} /><strong>{(totals.points / totals.count).toFixed(1)} / 5</strong><span>Average rating</span></div>
      <div className="card"><MessageSquare size={18} /><strong>{totals.count}</strong><span>Total ratings</span></div>
    </div>
    <section className="card">
      <div className="section-heading flex items-center gap-3"><span className="icon-box"><BarChart3 size={19} /></span><div><h2>Feedback trends by meal</h2><p>Compare approval and ratings across meal periods.</p></div></div>
      <ul className="trends grid gap-4">
        {items.map(({ id, name, dish, stats }) => <li key={id}>
          <div className="trend-head flex justify-between gap-2"><div><strong>{name}</strong><p>{dish.name}</p></div><span>{stats.average.toFixed(1)} / 5 · {stats.count} ratings</span></div>
          <div className="bar" aria-hidden="true"><span style={{ width: stats.approval + '%' }} /></div>
          <p className="fine">{stats.approval}% voted yes · {stats.total} votes</p>
        </li>)}
      </ul>
    </section>
    <section className="card">
      <h2>Cookhouse comments</h2>
      {items.map(({ id, dish, entry }) => <div key={id} className="dashboard-comment">
        <h3>{dish.name}</h3>
        {entry?.comment && <Comment name="You" rating={entry.rating} text={entry.comment} />}
        <Comment name="Sample diner" rating={4} text={dish.comment} />
      </div>)}
    </section>
  </div>;
}

function App() {
  const [state, setState] = useState(readState);
  const currentState = useRef(state);
  const [periodId, setPeriod] = useState('lunch');
  const [view, setView] = useState('menu');
  const dialogRef = useRef(null);
  const headingRef = useRef(null);
  const { camp, feedback } = state;
  const currentCamp = camps.find(({ id }) => id === camp);
  const period = periods.find(({ id }) => id === periodId);
  const dish = menus[camp][periodId];
  const feedbackKey = camp + '/' + periodId;
  const entry = feedback[feedbackKey] || {};
  const stats = mealStats(dish, entry);

  function commit(next) {
    currentState.current = next;
    setState(next);
    try {
      localStorage.setItem(storageKey, JSON.stringify(next));
      return true;
    } catch {
      return false;
    }
  }

  function save(patch) {
    const latest = currentState.current;
    return commit({ ...latest, feedback: {
      ...latest.feedback, [feedbackKey]: { ...latest.feedback[feedbackKey], ...patch },
    } });
  }

  function navigate(destination) {
    if (destination === view) return;
    setView(destination);
    requestAnimationFrame(() => {
      headingRef.current?.focus({ preventScroll: true });
      window.scrollTo(0, 0);
    });
  }

  const navigation = [['menu', Utensils, 'Menu'], ['review', MessageSquare, 'Feedback'], ['dashboard', BarChart3, 'Dashboard']];
  const titles = { menu: 'On the menu.', review: 'Meal feedback.', dashboard: 'Dining dashboard.' };
  const subtitles = {
    menu: 'See what’s cooking and have your say.',
    review: 'Share your experience with this meal.',
    dashboard: 'Explore sample votes, ratings and comments for this camp.',
  };

  return <div className="shell">
    <header className="mobile-header"><Brand /></header>
    <aside className="sidebar">
      <Brand />
      <nav aria-label="Main navigation">
        {navigation.map(([id, Icon, label]) => <button key={id} onClick={() => navigate(id)} aria-current={view === id ? 'page' : undefined}><Icon size={19} />{label}</button>)}
      </nav>
      <div className="sidebar-note"><span /> Prototype · Sample data</div>
    </aside>
    <div className="workspace">
      <header className="topbar">
        <span className="topbar-title">Cookhouse directory</span>
        <button className="camp-control" onClick={() => dialogRef.current.showModal()}><MapPin size={17} /><strong>{currentCamp.name}</strong><ChevronDown size={15} /></button>
      </header>
      <main>
        <div className="page-heading flex flex-wrap items-end justify-between gap-3">
          <div><div className="eyebrow"><i />{view === 'dashboard' ? 'COOKHOUSE INSIGHTS' : 'THE COOKHOUSE'}</div>
            <h1 ref={headingRef} tabIndex={-1}>{titles[view].slice(0, -1)}<span>.</span></h1><p>{subtitles[view]}</p>
          </div>
          <div className="sample-label"><CalendarDays size={17} /><span><strong>{view === 'dashboard' ? 'Sample activity' : 'Sample menu'}</strong><small>{currentCamp.name}</small></span></div>
        </div>
        {view === 'menu' && <div className="menu-layout grid gap-4">
          <Menu dish={dish} period={period} camp={camp} choosePeriod={setPeriod} stats={stats} openReview={() => navigate('review')} />
          <div className="grid content-start gap-4">
            <Vote key={feedbackKey} dish={dish} stats={stats} existingVote={entry.vote} onSave={save} />
            <section className="card community-card">
              <div className="section-heading flex items-center gap-3"><span className="icon-box"><MessageSquare size={18} /></span><div><h2>Recent comment</h2><p>From the cookhouse</p></div></div>
              {entry.comment ? <Comment name="You" rating={entry.rating} text={entry.comment} /> : <Comment name="Sample diner" rating={4} text={dish.comment} />}
              <button className="text-action" onClick={() => navigate('review')}>Rate this meal <ArrowRight size={16} /></button>
            </section>
          </div>
        </div>}
        {view === 'review' && <Review key={feedbackKey} state={entry} dish={dish} stats={stats} goBack={() => navigate('menu')} save={save} />}
        {view === 'dashboard' && <Dashboard camp={camp} feedback={feedback} />}
        <footer>Sample cookhouse data · Votes and reviews are stored in this browser.</footer>
      </main>
    </div>
    <CampPicker dialogRef={dialogRef} camp={camp} onSelect={(id) => {
      commit({ ...currentState.current, camp: id });
      dialogRef.current.close();
    }} />
  </div>;
}

createRoot(document.getElementById('root')).render(<App />);
