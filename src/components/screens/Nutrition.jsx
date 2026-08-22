import React, { useState, useMemo } from "react";
import Icon from "../ui/Icon.jsx";
import TopBar from "../ui/TopBar.jsx";
import { useAppState, useAppDispatch } from "../../state/store.jsx";
import { PARTNERS, RECIPES, DIETARY_PREFERENCES } from "../../data/mockData.js";
import { PartnerCard } from "./Discover.jsx";
import { buildUserContext, getMealRecommendation, getTodaysNutritionOverview, SAFETY_NOTE } from "../../lib/ai/index.js";

const MEAL_LABELS = { breakfast: "Breakfast", lunch: "Lunch", dinner: "Dinner", snack: "Snack" };

function PreferenceChips({ state, dispatch }) {
  return (
    <div className="tagrow" style={{ gap: 8, marginBottom: 18 }}>
      {DIETARY_PREFERENCES.map((d) => {
        const on = state.dietaryPreference === d.key;
        return (
          <span
            key={d.key}
            className="chip"
            style={on ? { borderColor: "var(--gold)", background: "var(--gold)", color: "#FFFFFF", cursor: "pointer" } : { cursor: "pointer" }}
            onClick={() => dispatch({ type: "set-dietary-preference", key: d.key })}
          >
            {d.label}
          </span>
        );
      })}
    </div>
  );
}

function RecipeDetail({ recipe, dispatch }) {
  const state = useAppState();
  const alreadyAdded = recipe.ingredients.every((ing) =>
    state.shoppingList.some((i) => i.recipeName === recipe.name && i.name === ing.name)
  );
  return (
    <div className="card">
      <h3 style={{ fontSize: 16, marginBottom: 4 }}>{recipe.name}</h3>
      <div className="recipe-macros" style={{ marginBottom: 4 }}>
        <span className="recipe-macro">{recipe.calories} cal</span>
        <span className="recipe-macro">{recipe.protein}g protein</span>
        <span className="recipe-macro">{recipe.carbs}g carbs</span>
        <span className="recipe-macro">{recipe.fat}g fat</span>
      </div>

      <div className="section-label" style={{ marginTop: 16 }}>Ingredients</div>
      {recipe.ingredients.map((ing) => (
        <div className="ingredient-row" key={ing.name}><span>{ing.name}</span><span>{ing.amount}</span></div>
      ))}

      <div className="recipe-steps">
        <div className="section-label">Method</div>
        {recipe.steps.map((s, i) => (
          <div className="recipe-step-row" key={i}>
            <span className="recipe-step-num">{i + 1}.</span>
            <span>{s}</span>
          </div>
        ))}
      </div>

      <button
        className={"btn btn-block " + (alreadyAdded ? "btn-outline on" : "btn-gold")}
        disabled={alreadyAdded}
        onClick={() => dispatch({ type: "add-recipe-to-shopping-list", value: { recipeName: recipe.name, ingredients: recipe.ingredients } })}
      >
        {alreadyAdded ? (
          <>On Shopping List <Icon name="check" color="var(--sage)" size={14} /></>
        ) : (
          <><Icon name="shopping" color="#FFFFFF" size={15} /> Add to Shopping List</>
        )}
      </button>
    </div>
  );
}

const SEGMENTS = [
  { key: "today", label: "Today" },
  { key: "recipes", label: "Recipes" },
  { key: "shopping", label: "Shopping List" },
  { key: "restaurants", label: "Restaurants" },
];

export default function Nutrition() {
  const state = useAppState();
  const dispatch = useAppDispatch();
  const [segment, setSegment] = useState("today");
  const [expandedRecipe, setExpandedRecipe] = useState(null);
  const mode = state.nutritionMode || "eat";

  const context = useMemo(() => buildUserContext(state), [state]);
  const overview = useMemo(() => getTodaysNutritionOverview(context, state.dietaryPreference), [context, state.dietaryPreference]);
  const recommendation = useMemo(
    () => getMealRecommendation(context, { dietaryPreference: state.dietaryPreference }),
    [context, state.dietaryPreference]
  );
  const restaurants = PARTNERS.filter((p) => p.cat === "Restaurants");
  const uncheckedCount = state.shoppingList.filter((i) => !i.checked).length;

  return (
    <div className="screen scroll nutrition">
      <TopBar back />
      <div style={{ padding: "0 22px" }}>
        <div className="connect-subnav">
          {SEGMENTS.map((s) => (
            <button key={s.key} className={segment === s.key ? "on" : ""} onClick={() => setSegment(s.key)}>
              {s.label}{s.key === "shopping" && uncheckedCount > 0 ? ` (${uncheckedCount})` : ""}
            </button>
          ))}
        </div>

        {segment === "today" && (
          <>
            <PreferenceChips state={state} dispatch={dispatch} />

            <div className="section-label">Today's Nutrition</div>
            <div className="card" style={{ padding: "0 18px", marginBottom: 20 }}>
              {overview.map((o) => (
                <div className="nutrition-overview-row" key={o.mealType}>
                  <span className="nutrition-overview-meal">{MEAL_LABELS[o.mealType]}</span>
                  <span className="nutrition-overview-name">{o.recipe.name}</span>
                  <span className="nutrition-overview-cal">{o.recipe.calories} cal</span>
                </div>
              ))}
            </div>

            <div className="eyebrow">{MEAL_LABELS[recommendation.mealType]} Recommendation</div>
            <h1 style={{ fontSize: 21, margin: "8px 0 6px" }}>{recommendation.headline}</h1>
            <p style={{ fontFamily: "Inter, sans-serif", fontSize: 13, color: "var(--muted)", lineHeight: 1.55, marginBottom: 4 }}>
              {recommendation.why}
            </p>
            <p style={{ fontFamily: "IBM Plex Mono, monospace", fontSize: 10, color: "var(--muted)", marginBottom: 4 }}>{SAFETY_NOTE}</p>

            <div className="macro-row" style={{ gridTemplateColumns: "repeat(4,1fr)" }}>
              <div className="macro-item"><div className="macro-val">{recommendation.recipe.calories}</div><div className="macro-lbl">Calories</div></div>
              <div className="macro-item"><div className="macro-val">{recommendation.recipe.protein}g</div><div className="macro-lbl">Protein</div></div>
              <div className="macro-item"><div className="macro-val">{recommendation.recipe.carbs}g</div><div className="macro-lbl">Carbs</div></div>
              <div className="macro-item"><div className="macro-val">{recommendation.recipe.fat}g</div><div className="macro-lbl">Fat</div></div>
            </div>

            <div className="seg-toggle">
              <button className={mode === "eat" ? "on" : ""} onClick={() => dispatch({ type: "nutrition-mode", key: "eat" })}>Eat Here</button>
              <button className={mode === "cook" ? "on" : ""} onClick={() => dispatch({ type: "nutrition-mode", key: "cook" })}>Cook at Home</button>
            </div>

            {mode === "eat" ? (
              restaurants.slice(0, 2).map((p) => <PartnerCard p={p} key={p.id} />)
            ) : (
              <RecipeDetail recipe={recommendation.recipe} dispatch={dispatch} />
            )}
          </>
        )}

        {segment === "recipes" && (
          <>
            <div className="section-label">All Recipes</div>
            {RECIPES.map((r) => (
              <div key={r.id}>
                <div className="recipe-card" onClick={() => setExpandedRecipe(expandedRecipe === r.id ? null : r.id)}>
                  <div className="recipe-card-top">
                    <div>
                      <div className="recipe-name">{r.name}</div>
                      <div className="recipe-meta">{MEAL_LABELS[r.mealType]}{r.diet.length ? " · " + r.diet.join(", ") : ""}</div>
                    </div>
                    <Icon name="chevron" size={15} color="#9CAAA4" style={{ transform: expandedRecipe === r.id ? "rotate(90deg)" : "none" }} />
                  </div>
                  <div className="recipe-macros">
                    <span className="recipe-macro">{r.calories} cal</span>
                    <span className="recipe-macro">{r.protein}g protein</span>
                    <span className="recipe-macro">{r.carbs}g carbs</span>
                  </div>
                </div>
                {expandedRecipe === r.id && (
                  <div style={{ marginTop: -4, marginBottom: 12 }} onClick={(e) => e.stopPropagation()}>
                    <RecipeDetail recipe={r} dispatch={dispatch} />
                  </div>
                )}
              </div>
            ))}
          </>
        )}

        {segment === "shopping" && (
          <>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 4 }}>
              <div className="section-label" style={{ marginBottom: 0 }}>Shopping List</div>
              {state.shoppingList.length > 0 && (
                <span className="link-btn" style={{ cursor: "pointer" }} onClick={() => dispatch({ type: "clear-shopping-list" })}>
                  Clear all
                </span>
              )}
            </div>
            {state.shoppingList.length === 0 ? (
              <div className="connect-empty">Nothing here yet — add ingredients from a recipe.</div>
            ) : (
              <div className="card" style={{ padding: "0 18px" }}>
                {state.shoppingList.map((item, i) => (
                  <div className="shopping-row" key={i} onClick={() => dispatch({ type: "toggle-shopping-item", id: i })}>
                    <div className={"shopping-check" + (item.checked ? " on" : "")}>
                      {item.checked && <Icon name="check" color="#FFFFFF" size={12} />}
                    </div>
                    <div className="shopping-info">
                      <div className={"shopping-name" + (item.checked ? " checked" : "")}>{item.name}</div>
                      <div className="shopping-recipe">{item.recipeName}</div>
                    </div>
                    <span className="shopping-amount">{item.amount}</span>
                  </div>
                ))}
              </div>
            )}
          </>
        )}

        {segment === "restaurants" && (
          <>
            <div className="section-label">Restaurants Near You</div>
            {restaurants.map((p) => <PartnerCard p={p} key={p.id} />)}
          </>
        )}
      </div>
    </div>
  );
}
