import { useMemo, useReducer } from 'react';
import { QUANTITE_MAX } from '../config';

const initialState = (baseId) => ({
  baseId, tailleId: null, pateId: null, qty: 1, toggled: [], surprise: false,
});

function reducer(state, action) {
  switch (action.type) {
    case 'base':
      return { ...state, baseId: action.id, toggled: [], surprise: false };
    case 'taille':
      return { ...state, tailleId: action.id, surprise: false };
    case 'pate':
      return { ...state, pateId: action.id, surprise: false };
    case 'topping':
      return {
        ...state,
        surprise: false,
        toggled: state.toggled.includes(action.id)
          ? state.toggled.filter((i) => i !== action.id)
          : [...state.toggled, action.id],
      };
    case 'qty':
      return { ...state, qty: Math.min(QUANTITE_MAX, Math.max(1, action.value)) };
    case 'surprise':
      return { ...initialState(action.baseId), tailleId: action.tailleId,
              pateId: action.pateId, toggled: action.toggled, surprise: true };
    default:
      return state;
  }
}

export function useComposer(initialBaseId) {
  const [state, dispatch] = useReducer(reducer, initialBaseId, initialState);

  const actions = useMemo(() => ({
    selectBase: (id) => dispatch({ type: 'base', id }),
    selectTaille: (id) => dispatch({ type: 'taille', id }),
    selectPate: (id) => dispatch({ type: 'pate', id }),
    toggleTopping: (id) => dispatch({ type: 'topping', id }),
    setQty: (value) => dispatch({ type: 'qty', value }),
    applySurprise: (s) => dispatch({ type: 'surprise', ...s }),
  }), []);

  return { state, actions };
}
