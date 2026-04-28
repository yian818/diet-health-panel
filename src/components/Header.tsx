import type { UserProfile } from '../types';
import { getGoalName } from '../utils/helpers';
import './Header.css';

interface HeaderProps {
  userProfile: UserProfile;
  targetCalories: number;
}

const Header: React.FC<HeaderProps> = ({ userProfile, targetCalories }) => {
  return (
    <header className="header">
      <div className="header-content">
        <div className="header-left">
          <h1 className="app-title">🥗 饮食健康记录</h1>
          <p className="app-subtitle">追踪您的每日营养摄入</p>
        </div>
        <div className="header-right">
          <div className="user-info">
            <div className="user-avatar">
              {userProfile.name.charAt(0)}
            </div>
            <div className="user-details">
              <span className="user-name">{userProfile.name}</span>
              <span className="user-goal">
                目标: {getGoalName(userProfile.goal)} · {targetCalories} 千卡
              </span>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
