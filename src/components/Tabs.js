import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import './Tabs.css';

const Tabs = ({ children }) => {
  const panels = React.Children.toArray(children);
  const [activeTab, setActiveTab] = useState(panels[0]?.props?.label || '');

  const handleClick = (label) => {
    setActiveTab(label);
  };

  return (
    <div className="tabs">
      <div className="tab-headers" role="tablist">
        {panels.map((child) => (
          <button
            key={child.props.label}
            type="button"
            role="tab"
            aria-selected={activeTab === child.props.label}
            className={`tab-header ${activeTab === child.props.label ? 'active' : ''}`}
            onClick={() => handleClick(child.props.label)}
          >
            {child.props.label}
          </button>
        ))}
      </div>
      <div className="tab-content" role="tabpanel">
        <AnimatePresence mode="wait">
          {panels.map((child) => {
            if (child.props.label !== activeTab) return null;
            return (
              <motion.div
                key={child.props.label}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.25 }}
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