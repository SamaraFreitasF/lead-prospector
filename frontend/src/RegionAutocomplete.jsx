import { useCallback, useEffect, useId, useRef, useState } from "react";
import {
  debounceMsForQuery,
  fetchCurrentLocation,
  fetchLocationSuggestions,
  getInstantSuggestions,
  loadRecentRegions,
  saveRecentRegion,
} from "./location.js";
import { IconClear, IconGps, IconHistory, IconPin } from "./icons.jsx";

function typeLabel(type) {
  if (type === "cep") return "CEP";
  if (type === "street") return "Rua";
  if (type === "city") return "Cidade";
  if (type === "recent") return "Recente";
  return "Endereço";
}

export default function RegionAutocomplete({ value, onChange, disabled }) {
  const listId = useId();
  const rootRef = useRef(null);
  const inputRef = useRef(null);
  const [open, setOpen] = useState(false);
  const [focused, setFocused] = useState(false);
  const [loading, setLoading] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const [apiSuggestions, setApiSuggestions] = useState([]);
  const [recents, setRecents] = useState(() => loadRecentRegions());
  const [geoLoading, setGeoLoading] = useState(false);
  const reqIdRef = useRef(0);

  const active = focused || open || Boolean(value.trim());

  const selectSuggestion = useCallback(
    (item) => {
      const label = item.label || "";
      onChange(label);
      saveRecentRegion(label);
      setRecents(loadRecentRegions());
      setOpen(false);
      setActiveIndex(-1);
      inputRef.current?.blur();
    },
    [onChange],
  );

  const loadSuggestions = useCallback(async (query) => {
    const id = ++reqIdRef.current;
    setApiSuggestions(getInstantSuggestions(query, 8));
    setLoading(true);
    try {
      const items = await fetchLocationSuggestions(query, { limit: 8 });
      if (id !== reqIdRef.current) return;
      setApiSuggestions(items);
    } catch (err) {
      if (err.name === "AbortError") return;
      if (id !== reqIdRef.current) return;
      setApiSuggestions(getInstantSuggestions(query, 8));
    } finally {
      if (id === reqIdRef.current) setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!open) return undefined;
    const delay = debounceMsForQuery(value);
    const timer = setTimeout(() => loadSuggestions(value), delay);
    return () => clearTimeout(timer);
  }, [value, open, loadSuggestions]);

  useEffect(() => {
    function onDocClick(e) {
      if (!rootRef.current?.contains(e.target)) {
        setOpen(false);
        setActiveIndex(-1);
      }
    }
    document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, []);

  const showRecents = open && !value.trim() && recents.length > 0;
  const showSuggestions = open && (value.trim() || apiSuggestions.length > 0);
  const flatItems = [];

  if (showRecents) {
    flatItems.push({ section: "Pesquisas recentes" });
    recents.forEach((r) => {
      flatItems.push({ ...r, type: "recent", icon: "history" });
    });
  }

  if (showSuggestions && apiSuggestions.length > 0) {
    if (flatItems.length) flatItems.push({ section: "Sugestões" });
    apiSuggestions.forEach((s) => {
      flatItems.push({ ...s, icon: "pin" });
    });
  }

  const selectable = flatItems.filter((i) => !i.section);

  async function handleCurrentLocation() {
    setGeoLoading(true);
    try {
      const loc = await fetchCurrentLocation();
      selectSuggestion(loc);
    } catch (err) {
      console.error(err);
    } finally {
      setGeoLoading(false);
    }
  }

  function onKeyDown(e) {
    if (!open && (e.key === "ArrowDown" || e.key === "ArrowUp")) {
      setOpen(true);
      return;
    }
    if (e.key === "Escape") {
      setOpen(false);
      setActiveIndex(-1);
      return;
    }
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((i) => Math.min(i + 1, selectable.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((i) => Math.max(i - 1, 0));
    } else if (e.key === "Enter" && activeIndex >= 0) {
      e.preventDefault();
      selectSuggestion(selectable[activeIndex]);
    }
  }

  let selectableIdx = -1;

  return (
    <div
      className={`region-autocomplete pill-field pill-field-location ${open ? "is-open" : ""} ${active ? "is-active" : ""}`}
      ref={rootRef}
    >
      <IconPin className="pill-field-icon" />

      <div className="pill-field-body">
        <label htmlFor="regiao" className="pill-field-label">
          Cidade, endereço ou CEP
        </label>
        <input
          ref={inputRef}
          id="regiao"
          type="text"
          value={value}
          disabled={disabled}
          autoComplete="off"
          role="combobox"
          aria-expanded={open}
          aria-controls={listId}
          aria-autocomplete="list"
          className="pill-field-input"
          onChange={(e) => {
            const next = e.target.value;
            onChange(next);
            setApiSuggestions(getInstantSuggestions(next, 8));
            setOpen(true);
            setActiveIndex(-1);
          }}
          onFocus={() => {
            setFocused(true);
            setOpen(true);
          }}
          onBlur={() => setFocused(false)}
          onKeyDown={onKeyDown}
        />
      </div>

      {loading && <span className="pill-spinner" aria-hidden="true" />}

      {value && !disabled && (
        <button
          type="button"
          className="pill-clear"
          aria-label="Limpar localização"
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => {
            onChange("");
            setOpen(true);
            inputRef.current?.focus();
          }}
        >
          <IconClear className="pill-clear-icon" />
        </button>
      )}

      {open && (
        <div className="region-dropdown" id={listId} role="listbox">
          <button
            type="button"
            className="region-item region-item-gps"
            onMouseDown={(e) => e.preventDefault()}
            onClick={handleCurrentLocation}
            disabled={geoLoading || disabled}
          >
            <IconGps className="region-icon" />
            <div className="region-item-text">
              <span className="region-item-label">
                {geoLoading ? "Obtendo localização…" : "Localização atual"}
              </span>
              <span className="region-item-detail">
                Encontre empresas perto de onde você está
              </span>
            </div>
          </button>

          {flatItems.map((item, i) => {
            if (item.section) {
              return (
                <div key={`sec-${item.section}`} className="region-section">
                  {item.section}
                </div>
              );
            }

            selectableIdx += 1;
            const idx = selectableIdx;
            const isActive = idx === activeIndex;
            const ItemIcon = item.icon === "history" ? IconHistory : IconPin;

            return (
              <button
                key={`${item.id || item.label}-${i}`}
                type="button"
                role="option"
                aria-selected={isActive}
                className={`region-item ${isActive ? "active" : ""}`}
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => selectSuggestion(item)}
                onMouseEnter={() => setActiveIndex(idx)}
              >
                <ItemIcon className="region-icon" />
                <div className="region-item-text">
                  <span className="region-item-label">{item.label}</span>
                  <span className="region-item-detail">
                    {item.detail || typeLabel(item.type)}
                  </span>
                </div>
              </button>
            );
          })}

          {!loading && value.trim() && apiSuggestions.length === 0 && (
            <div className="region-empty">
              {/^\d{5}-?\d{0,3}$/.test(value.trim()) && value.replace(/\D/g, "").length < 8
                ? "Digite os 8 números do CEP para ver o endereço."
                : "Nenhuma sugestão. Você pode digitar livremente e pesquisar."}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
