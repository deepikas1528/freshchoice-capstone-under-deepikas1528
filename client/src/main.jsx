import React, { useEffect, useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import './style.css';

const base = import.meta.env.VITE_API_URL || 'http://localhost:4000/api';
const money = (n) => `$${Number(n).toFixed(2)}`;

const CATEGORY_IMAGES = {
  Chicken:
    'https://images.unsplash.com/photo-1600891964092-4316c288032e?auto=format&fit=crop&w=1200&q=80',
  Vegetarian:
    'https://images.unsplash.com/photo-1546793665-c74683f339c1?auto=format&fit=crop&w=1200&q=80',
  Vegan:
    'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=1200&q=80',
  Seafood:
    'https://images.unsplash.com/photo-1467003909585-2f8a72700288?auto=format&fit=crop&w=1200&q=80',
  Beef:
    'https://images.unsplash.com/photo-1558030006-450675393462?auto=format&fit=crop&w=1200&q=80',
  Pork:
    'https://images.unsplash.com/photo-1603360946369-dc9bb6258143?auto=format&fit=crop&w=1200&q=80'
};

const blankRecipe = {
  name: '',
  category: 'Vegan',
  price: 12,
  minutes: 30,
  instructions: '',
  imageUrl: '',
  ingredients: []
};

function normalizeRecipe(recipe) {
  return {
    ...recipe,
    imageUrl: typeof recipe.imageUrl === 'string' ? recipe.imageUrl : ''
  };
}

function App() {
  const [recipes, setRecipes] = useState([]);
  const [session, setSession] = useState(null);
  const [page, setPage] = useState('Menu');
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('All');
  const [cart, setCart] = useState([]);
  const [orders, setOrders] = useState([]);
  const [dash, setDash] = useState(null);
  const [notice, setNotice] = useState(null);
  const [detail, setDetail] = useState(null);
  const [edit, setEdit] = useState(null);
  const [postAuthPage, setPostAuthPage] = useState(null);
  const [busy, setBusy] = useState(false);
  const [checkoutSummary, setCheckoutSummary] = useState(null);

  const categories = useMemo(
    () => ['All', ...new Set(recipes.map((r) => r.category))],
    [recipes]
  );

  const visibleRecipes = useMemo(
    () =>
      recipes.filter(
        (r) =>
          r.name.toLowerCase().includes(search.toLowerCase()) &&
          (filter === 'All' || r.category === filter)
      ),
    [recipes, search, filter]
  );

  const cartTotal = useMemo(
    () => cart.reduce((sum, item) => sum + item.price * item.servings, 0),
    [cart]
  );

  function show(message, type = 'ok') {
    const id = Date.now() + Math.random();
    setNotice({ id, message, type });
    window.clearTimeout(show.timer);
    show.timer = window.setTimeout(() => {
      setNotice((n) => (n && n.id === id ? null : n));
    }, 3500);
  }
  show.timer = show.timer || null;

  function recipeImage(recipe) {
    return recipe.imageUrl || CATEGORY_IMAGES[recipe.category] || CATEGORY_IMAGES.Vegan;
  }

  function fileToDataUrl(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = () => reject(new Error('Could not read the selected image.'));
      reader.readAsDataURL(file);
    });
  }

  async function api(path, method = 'GET', body) {
    const headers = {
      'Content-Type': 'application/json',
      ...(session ? { Authorization: `Bearer ${session.token}` } : {})
    };
    const res = await fetch(base + path, {
      method,
      headers,
      ...(body ? { body: JSON.stringify(body) } : {})
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Request failed');
    return data;
  }

  async function run(work) {
    try {
      setBusy(true);
      await work();
    } catch (e) {
      show(e.message, 'error');
    } finally {
      setBusy(false);
    }
  }

  async function loadRecipes() {
    const list = await api('/recipes');
    setRecipes(list.map(normalizeRecipe));
  }

  async function loadProtected() {
    setOrders(await api('/orders'));
    if (page === 'Admin') setDash(await api('/dashboard'));
  }

  useEffect(() => {
    run(async () => {
      await loadRecipes();
      show('Welcome to FreshChoice. Explore the weekly menu.', 'ok');
    });
  }, []);

  useEffect(() => {
    if (session && (page === 'Orders' || page === 'Admin')) run(loadProtected);
  }, [page, session]);

  function addToCart(recipe, servings) {
    setCart((prev) => [
      ...prev,
      { id: recipe._id, name: recipe.name, price: recipe.price, servings }
    ]);
    show(`Added ${servings} servings of ${recipe.name} to cart.`, 'ok');
  }

  function updateCartServings(idx, servings) {
    setCart((prev) =>
      prev.map((item, i) => (i === idx ? { ...item, servings } : item))
    );
    show('Serving size updated.', 'ok');
  }

  function removeCartItem(idx) {
    setCart((prev) => prev.filter((_, i) => i !== idx));
    show('Item removed from cart.', 'ok');
  }

  async function checkout() {
    if (!cart.length) return show('Your cart is empty.', 'error');
    await run(async () => {
      const snapshot = [...cart];
      const created = await api('/orders', 'POST', {
        items: cart.map((i) => ({ id: i.id, servings: i.servings }))
      });
      setCart([]);
      setPage('Orders');
      setOrders(await api('/orders'));
      setCheckoutSummary({
        id: created._id,
        total: created.total,
        items: snapshot
      });
      show(
        `Payment successful. Order placed for ${money(created.total)}.`,
        'ok'
      );
    });
  }

  function handleCheckoutClick() {
    if (!session) {
      setPostAuthPage('Cart');
      setPage('Register');
      show('Create an account to continue to checkout.', 'ok');
      return;
    }
    checkout();
  }

  function logout() {
    setSession(null);
    setPostAuthPage(null);
    setPage('Menu');
    show('Logged out.', 'ok');
  }

  async function saveRecipe(e) {
    e.preventDefault();
    const method = edit._id ? 'PUT' : 'POST';
    const path = edit._id ? `/recipes/${edit._id}` : '/recipes';
    await run(async () => {
      await api(path, method, edit);
      setEdit(null);
      await loadRecipes();
      setDash(await api('/dashboard'));
      show('Recipe saved.', 'ok');
    });
  }

  async function deleteRecipe(id) {
    await run(async () => {
      await api(`/recipes/${id}`, 'DELETE');
      await loadRecipes();
      show('Recipe deleted.', 'ok');
    });
  }

  async function updateCompleted(order, value) {
    await run(async () => {
      await api(`/orders/${order._id}`, 'PUT', { completed: Number(value) });
      await loadProtected();
      show('Completed servings updated.', 'ok');
    });
  }

  async function updateStock(name, grams) {
    await run(async () => {
      await api('/stock', 'PUT', { name, grams: Number(grams) });
      setDash(await api('/dashboard'));
      show(`Stock updated for ${name}.`, 'ok');
    });
  }

  return (
    <>
      <header className="topbar">
        <div>
          <strong>FreshChoice</strong>
          <p>Chef-inspired meal kits, production-ready tracking.</p>
        </div>
        <nav>
          {[
            'Menu',
            'Cart',
            ...(session
              ? ['Orders', ...(session.role === 'admin' ? ['Admin'] : [])]
              : ['Sign In', 'Register'])
          ].map((p) => (
            <button
              key={p}
              className={page === p ? 'active' : ''}
              onClick={() => {
                setPage(p);
              }}
            >
              {p}
              {p === 'Cart' ? ` (${cart.length})` : ''}
            </button>
          ))}
          {session && <button onClick={logout}>Logout</button>}
        </nav>
      </header>

      <main>
        {notice && (
          <div className={`toast ${notice.type === 'error' ? 'error' : 'ok'}`}>
            {notice.message}
          </div>
        )}

        {page === 'Menu' && (
          <>
            <section className="hero">
              <small>WEEKLY RECIPE EXPERIENCE</small>
              <h1>Better visuals. Better planning. Better meals.</h1>
              <p>
                Explore recipes with clear imagery, choose servings instantly,
                and move from idea to order in one smooth flow.
              </p>
            </section>

            <div className="toolbar">
              <input
                placeholder="Search recipes"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
              <select value={filter} onChange={(e) => setFilter(e.target.value)}>
                {categories.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </div>

            <div className="grid">
              {visibleRecipes.map((r) => (
                <article key={r._id}>
                  <img className="food-photo" src={recipeImage(r)} alt={r.name} loading="lazy" />
                  <h2>{r.name}</h2>
                  <p>
                    {r.category} • {r.minutes} min • {money(r.price)} per serving
                  </p>
                  <div className="actions">
                    <button onClick={() => setDetail(r)}>Recipe details</button>
                    <button onClick={() => addToCart(r, 2)}>Add 2 servings</button>
                    <button onClick={() => addToCart(r, 4)}>Add 4 servings</button>
                  </div>
                </article>
              ))}
            </div>

            {detail && (
              <section className="detail">
                <h3>{detail.name}</h3>
                <p>{detail.instructions}</p>
                <ul>
                  {detail.ingredients.map((i, idx) => (
                    <li key={`${i.name}-${idx}`}>
                      {i.name}: {i.grams}g per serving
                    </li>
                  ))}
                </ul>
                <button onClick={() => setDetail(null)}>Close</button>
              </section>
            )}
          </>
        )}

        {page === 'Cart' && (
          <section>
            <h2>Shopping cart</h2>
            {!cart.length && <p>No items yet. Add a recipe from Menu.</p>}
            {cart.map((item, idx) => (
              <article key={`${item.id}-${idx}`}>
                <h3>{item.name}</h3>
                <p>
                  {money(item.price)} x {item.servings} ={' '}
                  {money(item.price * item.servings)}
                </p>
                <div className="actions">
                  <button onClick={() => updateCartServings(idx, 2)}>2 servings</button>
                  <button onClick={() => updateCartServings(idx, 4)}>4 servings</button>
                  <button onClick={() => removeCartItem(idx)}>Remove</button>
                </div>
              </article>
            ))}
            <h3>Total: {money(cartTotal)}</h3>
            <button disabled={busy} onClick={handleCheckoutClick}>
              {session ? 'Simulated payment & checkout' : 'Register to checkout'}
            </button>
          </section>
        )}

        {page === 'Sign In' && (
          <AuthForm
            mode="signin"
            onSubmit={(body) =>
              run(async () => {
                const s = await api('/login', 'POST', body);
                setSession(s);
                const nextPage = postAuthPage || 'Menu';
                setPage(nextPage);
                setPostAuthPage(null);
                show('Signed in successfully.', 'ok');
              })
            }
            onSwitch={() => setPage('Register')}
          />
        )}

        {page === 'Register' && (
          <AuthForm
            mode="register"
            onSubmit={(body) =>
              run(async () => {
                await api('/register', 'POST', body);
                setPage('Sign In');
                show(
                  postAuthPage
                    ? 'Account created. Sign in to continue checkout.'
                    : 'Account created. Please sign in.',
                  'ok'
                );
              })
            }
            onSwitch={() => setPage('Sign In')}
          />
        )}

        {page === 'Orders' && session && (
          <section>
            <h2>Order history</h2>
            {!orders.length && <p>No orders yet.</p>}
            {orders.map((o) => (
              <article key={o._id}>
                <p>
                  {new Date(o.createdAt).toLocaleString()} • Total {money(o.total)}
                </p>
                <ul>
                  {o.items.map((it, idx) => (
                    <li key={`${it.recipe}-${idx}`}>
                      {it.name}: {it.servings} servings
                    </li>
                  ))}
                </ul>
              </article>
            ))}
          </section>
        )}

        {page === 'Admin' && session?.role === 'admin' && (
          <section>
            <h2>Production dashboard</h2>
            {dash && (
              <article>
                <p>
                  Ordered servings: {dash.ordered} • Completed servings: {dash.completed}
                </p>
                <div className="table">
                  <table>
                    <thead>
                      <tr>
                        <th>Ingredient</th>
                        <th>Required (g)</th>
                        <th>Available (g)</th>
                        <th>Shortage (g)</th>
                        <th>Update stock</th>
                      </tr>
                    </thead>
                    <tbody>
                      {dash.ingredients.map((i) => (
                        <tr key={i.name}>
                          <td>{i.name}</td>
                          <td>{i.required}</td>
                          <td>{i.available}</td>
                          <td>{i.shortage}</td>
                          <td>
                            <button
                              onClick={() => {
                                const value = prompt(`Stock grams for ${i.name}`, `${i.available}`);
                                if (value !== null) updateStock(i.name, value);
                              }}
                            >
                              Set
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </article>
            )}

            <h3>Pending and completed servings</h3>
            {orders.map((o) => {
              const totalServings = o.items.reduce((a, it) => a + it.servings, 0);
              return (
                <article key={o._id}>
                  <p>
                    Order {o._id.slice(-6)} • {totalServings} total servings
                  </p>
                  <label>
                    Completed
                    <input
                      type="number"
                      min={0}
                      max={totalServings}
                      defaultValue={o.completed}
                      onBlur={(e) => updateCompleted(o, e.target.value)}
                    />
                  </label>
                </article>
              );
            })}

            <h3>{edit?._id ? 'Edit recipe' : 'Add recipe'}</h3>
            <RecipeForm
              value={edit || blankRecipe}
              onChange={setEdit}
              onSubmit={saveRecipe}
              onCancel={() => setEdit(null)}
              onFileSelected={async (file) => {
                try {
                  const imageUrl = await fileToDataUrl(file);
                  setEdit((current) => ({ ...(current || blankRecipe), imageUrl }));
                  show('Image uploaded for this recipe form.', 'ok');
                } catch (e) {
                  show(e.message, 'error');
                }
              }}
            />

            <h3>Manage recipes</h3>
            <div className="grid">
              {recipes.map((r) => (
                <article key={r._id}>
                  <img className="food-photo" src={recipeImage(r)} alt={r.name} />
                  <h4>{r.name}</h4>
                  <p>
                    {r.category} • {money(r.price)}
                  </p>
                  <div className="actions">
                    <button onClick={() => setEdit(normalizeRecipe(r))}>Edit</button>
                    <button onClick={() => deleteRecipe(r._id)}>Delete</button>
                  </div>
                </article>
              ))}
            </div>
          </section>
        )}
      </main>

      {checkoutSummary && (
        <div className="modal-backdrop" onClick={() => setCheckoutSummary(null)}>
          <section className="modal" onClick={(e) => e.stopPropagation()}>
            <h3>Payment Complete</h3>
            <p>
              Order ID: <strong>{checkoutSummary.id.slice(-8).toUpperCase()}</strong>
            </p>
            <p>Total paid: {money(checkoutSummary.total)}</p>
            <ul>
              {checkoutSummary.items.map((item, idx) => (
                <li key={`${item.id}-${idx}`}>
                  {item.name} • {item.servings} servings
                </li>
              ))}
            </ul>
            <button onClick={() => setCheckoutSummary(null)}>Close</button>
          </section>
        </div>
      )}

      <footer>FreshChoice • Educational demo • Simulated checkout only</footer>
    </>
  );
}

function AuthForm({ mode, onSubmit, onSwitch }) {
  const isRegister = mode === 'register';
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [dob, setDob] = useState('');
  const [address, setAddress] = useState('');

  const title = isRegister ? 'Register' : 'Sign In';
  const cta = isRegister ? 'Create account' : 'Sign in';

  return (
    <form
      className="auth-form"
      onSubmit={(e) => {
        e.preventDefault();
        if (isRegister && password !== confirmPassword) {
          return;
        }
        onSubmit(
          isRegister
            ? { firstName, lastName, dob, address, email, password }
            : { email, password }
        );
      }}
    >
      <h2>{title}</h2>
      {isRegister && (
        <>
          <label>
            First name
            <input
              required
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
            />
          </label>
          <label>
            Last name
            <input
              required
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
            />
          </label>
          <label>
            Date of birth
            <input
              type="date"
              required
              value={dob}
              onChange={(e) => setDob(e.target.value)}
            />
          </label>
          <label>
            Address
            <textarea
              required
              value={address}
              onChange={(e) => setAddress(e.target.value)}
            />
          </label>
        </>
      )}
      <label>
        Email
        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
      </label>
      <label>
        Password
        <input
          type="password"
          required
          minLength={8}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
      </label>
      {isRegister && (
        <label>
          Confirm password
          <input
            type="password"
            required
            minLength={8}
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
          />
        </label>
      )}
      {isRegister && password !== confirmPassword && (
        <p className="notice error">Passwords do not match.</p>
      )}
      <button disabled={isRegister && password !== confirmPassword}>{cta}</button>
      <p className="auth-switch">
        {isRegister ? 'Already have an account?' : 'New here?'}{' '}
        <button type="button" className="linkish" onClick={onSwitch}>
          {isRegister ? 'Sign in' : 'Create one'}
        </button>
      </p>
    </form>
  );
}

function RecipeForm({ value, onChange, onSubmit, onCancel, onFileSelected }) {
  const v = value || blankRecipe;

  function patch(data) {
    onChange({ ...v, ...data });
  }

  function parseIngredients(text) {
    return text
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean)
      .map((line) => {
        const [name, grams] = line.split(',').map((x) => x.trim());
        return { name, grams: Number(grams) };
      })
      .filter((i) => i.name && Number.isFinite(i.grams) && i.grams > 0);
  }

  return (
    <form onSubmit={onSubmit}>
      <label>
        Name
        <input
          value={v.name}
          required
          onChange={(e) => patch({ name: e.target.value })}
        />
      </label>
      <label>
        Category
        <input
          value={v.category}
          required
          onChange={(e) => patch({ category: e.target.value })}
        />
      </label>
      <label>
        Price
        <input
          type="number"
          min={0.01}
          step="0.01"
          value={v.price}
          onChange={(e) => patch({ price: Number(e.target.value) })}
        />
      </label>
      <label>
        Minutes
        <input
          type="number"
          min={1}
          value={v.minutes}
          onChange={(e) => patch({ minutes: Number(e.target.value) })}
        />
      </label>
      <label>
        Recipe image URL (optional)
        <input
          type="url"
          placeholder="https://example.com/meal.jpg"
          value={v.imageUrl || ''}
          onChange={(e) => patch({ imageUrl: e.target.value })}
        />
      </label>
      <label>
        Or upload image file (optional)
        <input
          type="file"
          accept="image/*"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) onFileSelected(file);
            e.target.value = '';
          }}
        />
      </label>
      <label>
        Instructions
        <textarea
          value={v.instructions}
          onChange={(e) => patch({ instructions: e.target.value })}
        />
      </label>
      <label>
        Ingredients (one per line: Name,Grams)
        <textarea
          value={v.ingredients.map((i) => `${i.name},${i.grams}`).join('\n')}
          onChange={(e) => patch({ ingredients: parseIngredients(e.target.value) })}
        />
      </label>
      <div className="actions">
        <button>Save recipe</button>
        <button type="button" onClick={onCancel}>
          Cancel
        </button>
      </div>
    </form>
  );
}

createRoot(document.getElementById('root')).render(<App />);
