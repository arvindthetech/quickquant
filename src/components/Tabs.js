import React from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import './Tabs.css';

const toSlug = (label) =>
  label
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');

const Tabs = ({ children }) => {
  const panels = React.Children.toArray(children);
  const [searchParams, setSearchParams] = useSearchParams();
  const defaultLabel = panels[0]?.props?.label || '';
  const requestedTab = searchParams.get('tab');

  const matchedPanel = panels.find(
    (panel) => toSlug(panel.props.label) === requestedTab
  );
  const activeTab = matchedPanel ? matchedPanel.props.label : defaultLabel;

  const handleClick = (label) => {
    const slug = toSlug(label);
    if (label === defaultLabel) {
      const next = new URLSearchParams(searchParams);
      next.delete('tab');
      setSearchParams(next, { replace: true });
    } else {
      setSearchParams({ tab: slug }, { replace: true });
    }
  };

  return (
    <div className="tabs">
      <div className="tab-headers" role="tablist">
        {panels.map((child) => {
          const isActive = activeTab === child.props.label;
          const badge = child.props.count;
          return (
            <button
              key={child.props.label}
              type="button"
              role="tab"
              aria-selected={isActive}
              className={`tab-header ${isActive ? 'active' : ''}`}
              onClick={() => handleClick(child.props.label)}
            >
              <span>{child.props.label}</span>
              {typeof badge === 'number' && (
                <span className="tab-count tabular-nums">{badge}</span>
              )}
            </button>
          );
        })}
      </div>
      <div className="tab-content" role="tabpanel">
        <AnimatePresence mode="wait">
          {panels.map((child) => {
            if (child.props.label !== activeTab) return null;
            return (
              <motion.div
                key={child.props.label}
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.18 }}
              >
                {child.props.children}
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </div>
  );
};

const TabPanel = ({ children }) => {
  return <div>{children}</div>;
};

export { Tabs, TabPanel };