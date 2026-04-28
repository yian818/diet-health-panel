import { useState } from 'react';
import {
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer
} from 'recharts';
import type { DailyNutrition, DietRecord, ChartDataPoint } from '../types';
import {
  calculateDailyNutrition,
  getDaysInRange,
  formatDate,
  getMealTypeName
} from '../utils/helpers';
import LoadingSpinner from './LoadingSpinner';
import './NutritionChart.css';

interface NutritionChartProps {
  records: DietRecord[];
  selectedDate: string;
  loadingState: 'idle' | 'loading' | 'success' | 'error';
}

const COLORS = {
  breakfast: '#f59e0b',
  lunch: '#3b82f6',
  dinner: '#10b981',
  snack: '#8b5cf6',
  protein: '#3b82f6',
  carbs: '#10b981',
  fat: '#f59e0b',
  fiber: '#8b5cf6'
};

type ChartView = 'daily' | 'weekly' | 'monthly';
type ChartType = 'macros' | 'meals' | 'trend';

const NutritionChart: React.FC<NutritionChartProps> = ({
  records,
  selectedDate,
  loadingState
}) => {
  const [chartView, setChartView] = useState<ChartView>('daily');
  const [chartType, setChartType] = useState<ChartType>('macros');

  const dailyNutrition = calculateDailyNutrition(records, selectedDate);

  const getWeeklyData = (): DailyNutrition[] => {
    const date = new Date(selectedDate);
    const day = date.getDay();
    const diff = date.getDate() - day + (day === 0 ? -6 : 1);
    const monday = new Date(date.setDate(diff));
    const weekDates = getDaysInRange(
      formatDate(monday),
      formatDate(new Date(monday.setDate(monday.getDate() + 6)))
    );

    return weekDates.map((d) => calculateDailyNutrition(records, d));
  };

  const getMonthlyData = (): DailyNutrition[] => {
    const date = new Date(selectedDate);
    const year = date.getFullYear();
    const month = date.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const monthDates = getDaysInRange(formatDate(firstDay), formatDate(lastDay));

    return monthDates.map((d) => calculateDailyNutrition(records, d));
  };

  const getMacroPieData = (nutrition: DailyNutrition): ChartDataPoint[] => {
    const proteinCalories = nutrition.totalProtein * 4;
    const carbsCalories = nutrition.totalCarbs * 4;
    const fatCalories = nutrition.totalFat * 9;
    const total = proteinCalories + carbsCalories + fatCalories;

    if (total === 0) return [];

    return [
      { name: '蛋白质', value: Math.round((proteinCalories / total) * 100), color: COLORS.protein },
      { name: '碳水化合物', value: Math.round((carbsCalories / total) * 100), color: COLORS.carbs },
      { name: '脂肪', value: Math.round((fatCalories / total) * 100), color: COLORS.fat }
    ];
  };

  const getMealPieData = (nutrition: DailyNutrition): ChartDataPoint[] => {
    return [
      { name: '早餐', value: nutrition.mealBreakdown.breakfast.calories, color: COLORS.breakfast },
      { name: '午餐', value: nutrition.mealBreakdown.lunch.calories, color: COLORS.lunch },
      { name: '晚餐', value: nutrition.mealBreakdown.dinner.calories, color: COLORS.dinner },
      { name: '加餐', value: nutrition.mealBreakdown.snack.calories, color: COLORS.snack }
    ].filter((item) => item.value > 0);
  };

  const getTrendChartData = (data: DailyNutrition[]) => {
    return data.map((d, index) => ({
      name: chartView === 'daily' ? '今日' : chartView === 'weekly' ? `周${index + 1}` : `${index + 1}日`,
      date: d.date,
      calories: d.totalCalories,
      protein: d.totalProtein,
      carbs: d.totalCarbs,
      fat: d.totalFat
    }));
  };

  const renderMacrosChart = () => {
    const data = getMacroPieData(dailyNutrition);

    if (data.length === 0) {
      return (
        <div className="empty-chart">
          <p>暂无营养数据</p>
        </div>
      );
    }

    return (
      <ResponsiveContainer width="100%" height={300}>
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            innerRadius={60}
            outerRadius={100}
            paddingAngle={5}
            dataKey="value"
            label={({ name, value }) => `${name}: ${value}%`}
          >
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={entry.color} />
            ))}
          </Pie>
          <Tooltip formatter={(value) => `${value}%`} />
          <Legend />
        </PieChart>
      </ResponsiveContainer>
    );
  };

  const renderMealsChart = () => {
    const data = getMealPieData(dailyNutrition);

    if (data.length === 0) {
      return (
        <div className="empty-chart">
          <p>暂无餐次数据</p>
        </div>
      );
    }

    return (
      <ResponsiveContainer width="100%" height={300}>
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            innerRadius={60}
            outerRadius={100}
            paddingAngle={5}
            dataKey="value"
            label={({ name, value }) => `${name}: ${value} 千卡`}
          >
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={entry.color} />
            ))}
          </Pie>
          <Tooltip formatter={(value) => `${value} 千卡`} />
          <Legend />
        </PieChart>
      </ResponsiveContainer>
    );
  };

  const renderTrendChart = () => {
    let data: DailyNutrition[];
    if (chartView === 'daily') {
      data = [dailyNutrition];
    } else if (chartView === 'weekly') {
      data = getWeeklyData();
    } else {
      data = getMonthlyData();
    }

    const chartData = getTrendChartData(data);

    return (
      <ResponsiveContainer width="100%" height={300}>
        <LineChart data={chartData}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
          <XAxis
            dataKey="name"
            stroke="#64748b"
            tick={{ fontSize: 12 }}
          />
          <YAxis
            stroke="#64748b"
            tick={{ fontSize: 12 }}
          />
          <Tooltip
            contentStyle={{
              background: 'white',
              border: '1px solid #e2e8f0',
              borderRadius: '0.5rem',
              boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
            }}
            formatter={(value, name) => {
              const labels: Record<string, string> = {
                calories: '热量',
                protein: '蛋白质',
                carbs: '碳水化合物',
                fat: '脂肪'
              };
              const units: Record<string, string> = {
                calories: '千卡',
                protein: 'g',
                carbs: 'g',
                fat: 'g'
              };
              return [`${value} ${units[name as keyof typeof units]}`, labels[name as keyof typeof labels]];
            }}
          />
          <Legend />
          <Line
            type="monotone"
            dataKey="calories"
            stroke={COLORS.carbs}
            strokeWidth={2}
            dot={{ fill: COLORS.carbs }}
            name="热量"
          />
          <Line
            type="monotone"
            dataKey="protein"
            stroke={COLORS.protein}
            strokeWidth={2}
            dot={{ fill: COLORS.protein }}
            name="蛋白质"
          />
          <Line
            type="monotone"
            dataKey="carbs"
            stroke={COLORS.breakfast}
            strokeWidth={2}
            dot={{ fill: COLORS.breakfast }}
            name="碳水"
          />
          <Line
            type="monotone"
            dataKey="fat"
            stroke={COLORS.snack}
            strokeWidth={2}
            dot={{ fill: COLORS.snack }}
            name="脂肪"
          />
        </LineChart>
      </ResponsiveContainer>
    );
  };

  return (
    <div className="nutrition-chart-card">
      <div className="chart-header">
        <h3 className="chart-title">营养统计</h3>
        <div className="chart-controls">
          <div className="view-tabs">
            {[
              { value: 'daily' as ChartView, label: '日' },
              { value: 'weekly' as ChartView, label: '周' },
              { value: 'monthly' as ChartView, label: '月' }
            ].map((tab) => (
              <button
                key={tab.value}
                className={`view-tab ${chartView === tab.value ? 'active' : ''}`}
                onClick={() => setChartView(tab.value)}
              >
                {tab.label}
              </button>
            ))}
          </div>
          <div className="type-tabs">
            {[
              { value: 'macros' as ChartType, label: '宏量营养素' },
              { value: 'meals' as ChartType, label: '餐次分布' },
              { value: 'trend' as ChartType, label: '趋势图' }
            ].map((tab) => (
              <button
                key={tab.value}
                className={`type-tab ${chartType === tab.value ? 'active' : ''}`}
                onClick={() => setChartType(tab.value)}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <LoadingSpinner loadingState={loadingState}>
        <div className="chart-content">
          {chartType === 'macros' && renderMacrosChart()}
          {chartType === 'meals' && renderMealsChart()}
          {chartType === 'trend' && renderTrendChart()}
        </div>
      </LoadingSpinner>
    </div>
  );
};

export default NutritionChart;
