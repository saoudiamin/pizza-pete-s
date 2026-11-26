import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/layout/Layout';
import MenuPage from './pages/MenuPage';
import PizzaDetailsPage from './pages/PizzaDetailsPage';
import ComposerPage from './pages/ComposerPage';

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<MenuPage />} />
        <Route path="/pizzas/:id" element={<PizzaDetailsPage />} />
        <Route path="/composer" element={<ComposerPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}
