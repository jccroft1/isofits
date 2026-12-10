import './ThemeToggle.css';
import useTheme from '../../../hooks/useTheme';
import Icon from '../Icon/Icon';

export default function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();
  const label = `Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`;

  return (
    <button className="theme-toggle" type="button" onClick={toggleTheme} aria-label={label} title={label}>
      <Icon name={theme === 'dark' ? 'sun' : 'moon'} width="20" height="20" />
    </button>
  );
}
