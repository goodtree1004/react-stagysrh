import React, { useState, useEffect } from 'react';
import { Check, Plus, Trash2, RotateCcw, Award, Calendar, BookOpen, TrendingUp, Scissors, FileText, UserPlus, BarChart2, X } from 'lucide-react';

const DesignerGrowthChecklist = () => {
  // --- 초기 데이터 설정 ---
  const initialHabits = [
    { id: 'h1', text: '인스타 스토리 2개 업로드', completed: false, note: '' },
    { id: 'h2', text: '네이버/카카오 리뷰 답글 달기', completed: false, note: '' },
    { id: 'h3', text: '매장 청결 및 도구 정리', completed: false, note: '' },
  ];

  const initialWeekly = [
    { id: 'w1', text: '성장 독서 (최소 1챕터)', completed: false, note: '' },
    { id: 'w2', text: '블로그 포스팅 1건', completed: false, note: '' },
    { id: 'w3', text: '주간 매출 분석하기', completed: false, note: '' },
  ];

  const initialMonthly = [
    { id: 'm1', text: '헤어 모델 작업 1명', completed: false, note: '' },
    { id: 'm2', text: '고객 감사 문자 발송', completed: false, note: '' },
  ];

  // --- 상태 관리 ---
  
  // 1. 오늘의 루틴 (습관)
  const [habits, setHabits] = useState(() => {
    const saved = localStorage.getItem('designer_habits');
    return saved ? JSON.parse(saved) : initialHabits;
  });

  // 2. 예약 고객 (매일 초기화 대상)
  const [clients, setClients] = useState(() => {
    const saved = localStorage.getItem('designer_clients');
    return saved ? JSON.parse(saved) : []; // 초기엔 고객 없음
  });

  // 3. 주간/월간 목표
  const [weeklyTasks, setWeeklyTasks] = useState(() => {
    const saved = localStorage.getItem('designer_weekly');
    return saved ? JSON.parse(saved) : initialWeekly;
  });
  
  const [monthlyTasks, setMonthlyTasks] = useState(() => {
    const saved = localStorage.getItem('designer_monthly');
    return saved ? JSON.parse(saved) : initialMonthly;
  });

  // 4. 통계 데이터 (히스토리)
  const [history, setHistory] = useState(() => {
    const saved = localStorage.getItem('designer_history');
    return saved ? JSON.parse(saved) : [];
  });

  // UI 상태
  const [activeTab, setActiveTab] = useState('daily'); // daily, weekly, monthly, stats
  const [newClientName, setNewClientName] = useState('');
  const [newTaskInput, setNewTaskInput] = useState('');
  const [expandedNotes, setExpandedNotes] = useState([]);

  // 날짜 포맷팅 (헤더 표시용)
  const todayDate = new Date().toLocaleDateString('ko-KR', {
    month: 'long',
    day: 'numeric',
    weekday: 'long'
  });

  // --- 저장 로직 (useEffect) ---
  useEffect(() => localStorage.setItem('designer_habits', JSON.stringify(habits)), [habits]);
  useEffect(() => localStorage.setItem('designer_clients', JSON.stringify(clients)), [clients]);
  useEffect(() => localStorage.setItem('designer_weekly', JSON.stringify(weeklyTasks)), [weeklyTasks]);
  useEffect(() => localStorage.setItem('designer_monthly', JSON.stringify(monthlyTasks)), [monthlyTasks]);
  useEffect(() => localStorage.setItem('designer_history', JSON.stringify(history)), [history]);

  // --- 헬퍼 함수 ---
  
  const getListByTab = () => {
    if (activeTab === 'daily') return null; // Daily는 별도 처리
    if (activeTab === 'weekly') return weeklyTasks;
    if (activeTab === 'monthly') return monthlyTasks;
    return [];
  };

  const setListByTab = (newList) => {
    if (activeTab === 'weekly') setWeeklyTasks(newList);
    if (activeTab === 'monthly') setMonthlyTasks(newList);
  };

  // --- 액션 핸들러 ---

  // 고객 추가
  const addClient = (e) => {
    e.preventDefault();
    if (!newClientName.trim()) return;
    const newClient = {
      id: `c_${Date.now()}`,
      text: `${newClientName}님`, // 이름 뒤에 '님' 자동 붙임
      completed: false,
      note: '',
      isClient: true // 고객임을 표시
    };
    setClients([...clients, newClient]);
    setNewClientName('');
    // 입력 후 바로 메모창 열어주기 (상담 내용 적을 수 있게)
    setExpandedNotes(prev => [...prev, newClient.id]);
  };

  // 일반 할일 추가 (주간/월간/루틴)
  const addTask = (e) => {
    e.preventDefault();
    if (!newTaskInput.trim()) return;
    const newTask = { id: Date.now(), text: newTaskInput, completed: false, note: '' };
    
    if (activeTab === 'daily') {
      setHabits([...habits, newTask]);
    } else {
      setListByTab([...getListByTab(), newTask]);
    }
    setNewTaskInput('');
  };

  // 토글 (완료/미완료)
  const toggleItem = (id, listType) => {
    if (listType === 'clients') {
      setClients(clients.map(t => t.id === id ? { ...t, completed: !t.completed } : t));
    } else if (listType === 'habits') {
      setHabits(habits.map(t => t.id === id ? { ...t, completed: !t.completed } : t));
    } else {
      const currentList = getListByTab();
      setListByTab(currentList.map(t => t.id === id ? { ...t, completed: !t.completed } : t));
    }
  };

  // 삭제
  const deleteItem = (id, listType) => {
    if (listType === 'clients') {
      setClients(clients.filter(t => t.id !== id));
    } else if (listType === 'habits') {
      setHabits(habits.filter(t => t.id !== id));
    } else {
      setListByTab(getListByTab().filter(t => t.id !== id));
    }
  };

  // 메모 업데이트
  const updateNote = (id, text, listType) => {
    const updater = (list) => list.map(t => t.id === id ? { ...t, note: text } : t);
    if (listType === 'clients') setClients(updater(clients));
    else if (listType === 'habits') setHabits(updater(habits));
    else setListByTab(updater(getListByTab()));
  };

  // --- 핵심 기능: 하루 마감 및 통계 저장 ---
  const finishDay = () => {
    if (!window.confirm('오늘 하루를 마감하시겠습니까?\n\n- 예약 고객 리스트가 초기화됩니다.\n- 오늘의 성취율이 통계에 기록됩니다.')) return;

    // 1. 성취율 계산 (루틴 + 고객)
    const totalItems = habits.length + clients.length;
    const completedItems = habits.filter(h => h.completed).length + clients.filter(c => c.completed).length;
    const score = totalItems === 0 ? 0 : Math.round((completedItems / totalItems) * 100);

    // 2. 기록 저장
    const todayLog = {
      date: new Date().toLocaleDateString('ko-KR', { month: 'short', day: 'numeric' }),
      score: score,
      clientCount: clients.length,
      timestamp: Date.now()
    };
    
    // 최근 7일 기록만 유지
    const newHistory = [...history, todayLog].slice(-7); 
    setHistory(newHistory);

    // 3. 초기화 (고객 리스트 삭제, 습관 체크 해제)
    setClients([]);
    setHabits(habits.map(h => ({ ...h, completed: false, note: '' }))); // 습관은 유지하되 체크만 해제

    alert(`수고하셨습니다! 👏\n오늘의 성장 점수: ${score}점`);
    setActiveTab('stats'); // 통계 탭으로 이동
  };

  // 진행률 계산 (화면 표시용)
  const calculateProgress = () => {
    let total = 0;
    let done = 0;

    if (activeTab === 'daily') {
      total = habits.length + clients.length;
      done = habits.filter(h => h.completed).length + clients.filter(c => c.completed).length;
    } else if (activeTab === 'stats') {
      return 0; // 통계탭은 프로그레스바 제외
    } else {
      const list = getListByTab();
      total = list.length;
      done = list.filter(t => t.completed).length;
    }
    return total === 0 ? 0 : Math.round((done / total) * 100);
  };

  const progress = calculateProgress();

  // --- 렌더링 컴포넌트 ---
  
  const TaskItem = ({ item, listType }) => (
    <div className={`mb-3 p-3 rounded-xl border transition-all ${item.completed ? 'bg-gray-50 border-gray-100' : 'bg-white border-gray-200 shadow-sm'}`}>
      <div className="flex items-center gap-3">
        <button
          onClick={() => toggleItem(item.id, listType)}
          className={`flex-shrink-0 w-6 h-6 rounded-full border-2 flex items-center justify-center transition-colors ${
            item.completed ? 'bg-purple-500 border-purple-500 text-white' : 'border-gray-300 hover:border-purple-400'
          }`}
        >
          <Check size={14} strokeWidth={3} />
        </button>
        
        <div className="flex-1 flex flex-col justify-center" onClick={() => toggleItem(item.id, listType)}>
          <span className={`text-sm ${item.completed ? 'text-gray-400 line-through' : 'text-gray-800 font-medium'}`}>
            {item.text}
          </span>
          {item.isClient && <span className="text-[10px] text-purple-500 font-bold">예약 고객</span>}
        </div>

        <button 
          onClick={() => setExpandedNotes(prev => prev.includes(item.id) ? prev.filter(id => id !== item.id) : [...prev, item.id])}
          className={`p-2 rounded-lg ${item.note || expandedNotes.includes(item.id) ? 'text-purple-600 bg-purple-50' : 'text-gray-400 hover:bg-gray-50'}`}
        >
          <FileText size={16} />
        </button>

        <button onClick={() => deleteItem(item.id, listType)} className="text-gray-300 hover:text-red-500 p-1">
          <Trash2 size={16} />
        </button>
      </div>

      {/* 메모 영역 */}
      {(expandedNotes.includes(item.id) || item.note) && (
        <div className={`mt-2 ml-9 transition-all ${expandedNotes.includes(item.id) ? 'block' : 'hidden'}`}>
          <textarea
            value={item.note}
            onChange={(e) => updateNote(item.id, e.target.value, listType)}
            placeholder={item.isClient ? "시술 내용, 상담 포인트, 특징 기록..." : "메모를 입력하세요"}
            className="w-full p-2 text-sm bg-yellow-50 border border-yellow-200 rounded-lg focus:outline-none focus:border-yellow-400 text-gray-700 min-h-[80px]"
          />
        </div>
      )}
      {!expandedNotes.includes(item.id) && item.note && (
        <div 
          onClick={() => setExpandedNotes([...expandedNotes, item.id])}
          className="mt-2 ml-9 text-xs text-gray-500 bg-gray-50 p-2 rounded cursor-pointer truncate"
        >
          📝 {item.note}
        </div>
      )}
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-100 flex flex-col items-center py-4 sm:py-8 px-4 font-sans text-gray-800">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-xl overflow-hidden border border-gray-200 flex flex-col h-[90vh] sm:h-auto">
        
        {/* 헤더 */}
        <div className="bg-purple-700 p-6 text-white flex-shrink-0">
          <div className="flex justify-between items-start">
            <div>
              <span className="text-purple-200 text-xs font-semibold mb-1 block">{todayDate}</span>
              <h1 className="text-xl font-bold flex items-center gap-2">
                <Scissors className="text-yellow-300" size={20} />
                디자이너 성장 노트
              </h1>
              <p className="text-purple-200 text-xs mt-1">오늘의 기록이 내일의 연봉이 됩니다</p>
            </div>
            {activeTab === 'daily' && (
              <button 
                onClick={finishDay}
                className="bg-yellow-400 hover:bg-yellow-500 text-purple-900 text-xs font-bold px-3 py-1.5 rounded-full shadow-lg transition-transform active:scale-95 animate-pulse"
              >
                오늘 마감하기
              </button>
            )}
          </div>

          {activeTab !== 'stats' && (
            <div className="mt-5">
              <div className="flex justify-between text-xs font-semibold mb-1 text-purple-100">
                <span>오늘의 달성률</span>
                <span>{progress}%</span>
              </div>
              <div className="w-full bg-black/20 rounded-full h-2">
                <div 
                  className="bg-yellow-400 h-2 rounded-full transition-all duration-500" 
                  style={{ width: `${progress}%` }}
                ></div>
              </div>
            </div>
          )}
        </div>

        {/* 탭 메뉴 */}
        <div className="flex border-b border-gray-100 flex-shrink-0">
          {[
            { id: 'daily', label: '오늘', icon: <Calendar size={16} /> },
            { id: 'weekly', label: '주간', icon: <BookOpen size={16} /> },
            { id: 'monthly', label: '월간', icon: <TrendingUp size={16} /> },
            { id: 'stats', label: '통계', icon: <BarChart2 size={16} /> },
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex-1 py-3 flex flex-col items-center gap-1 text-xs font-medium transition-colors ${
                activeTab === tab.id ? 'text-purple-700 bg-purple-50 border-b-2 border-purple-700' : 'text-gray-400 hover:bg-gray-50'
              }`}
            >
              {tab.icon}
              <span>{tab.label}</span>
            </button>
          ))}
        </div>

        {/* 컨텐츠 영역 (스크롤 가능) */}
        <div className="flex-1 overflow-y-auto p-4 bg-gray-50">
          
          {/* 1. 통계 탭 */}
          {activeTab === 'stats' && (
            <div className="space-y-6">
              <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-100">
                <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
                  <TrendingUp className="text-purple-600" size={20}/>
                  최근 성장 리포트
                </h3>
                {history.length === 0 ? (
                  <div className="text-center py-8 text-gray-400 text-sm">
                    아직 기록된 데이터가 없습니다.<br/>'오늘 마감하기'를 눌러 기록을 시작해보세요!
                  </div>
                ) : (
                  <div className="flex items-end justify-between h-40 gap-2 mt-4 px-2">
                    {history.map((log, idx) => (
                      <div key={idx} className="flex flex-col items-center flex-1 group">
                        <div className="relative w-full flex justify-center">
                          <div 
                            className={`w-full max-w-[20px] rounded-t-lg transition-all duration-1000 ${
                              log.score >= 80 ? 'bg-purple-500' : log.score >= 50 ? 'bg-purple-300' : 'bg-gray-300'
                            }`}
                            style={{ height: `${Math.max(log.score, 10) * 1.5}px` }} 
                          ></div>
                          <div className="absolute -top-6 text-[10px] font-bold text-gray-600 opacity-0 group-hover:opacity-100 transition-opacity">
                            {log.score}%
                          </div>
                        </div>
                        <div className="text-[10px] text-gray-500 mt-2 font-medium">{log.date}</div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
              
              <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-100">
                <h4 className="text-sm font-bold text-gray-700 mb-2">💡 성장 코멘트</h4>
                <p className="text-sm text-gray-600 leading-relaxed">
                  {history.length > 0 && history[history.length - 1].score >= 80 
                    ? "훌륭합니다! 꾸준함이 최고의 재능입니다. 이 기세를 유지하세요."
                    : "조금 더 분발해볼까요? 작은 목표부터 하나씩 달성해보세요."}
                </p>
              </div>
            </div>
          )}

          {/* 2. 데일리 탭 (특별한 구조) */}
          {activeTab === 'daily' && (
            <div className="space-y-6">
              {/* 예약 고객 섹션 */}
              <div>
                <h3 className="text-sm font-bold text-gray-500 mb-2 flex items-center gap-1">
                  <UserPlus size={14} /> 오늘의 예약 고객 ({clients.length}명)
                </h3>
                
                {/* 고객 추가 입력창 */}
                <form onSubmit={addClient} className="flex gap-2 mb-3">
                  <input
                    type="text"
                    value={newClientName}
                    onChange={(e) => setNewClientName(e.target.value)}
                    placeholder="고객 이름 입력 (예: 1시 김미영)"
                    className="flex-1 px-3 py-2 text-sm rounded-lg border border-purple-200 focus:outline-none focus:ring-2 focus:ring-purple-500"
                  />
                  <button type="submit" className="bg-purple-600 text-white p-2 rounded-lg">
                    <Plus size={18} />
                  </button>
                </form>

                {clients.length === 0 ? (
                  <div className="text-center py-6 border-2 border-dashed border-gray-200 rounded-xl bg-white text-gray-400 text-xs">
                    오늘 예약된 고객님을 추가해주세요.
                  </div>
                ) : (
                  clients.map(item => <TaskItem key={item.id} item={item} listType="clients" />)
                )}
              </div>

              {/* 습관 루틴 섹션 */}
              <div>
                <h3 className="text-sm font-bold text-gray-500 mb-2 mt-6 flex items-center gap-1">
                  <Award size={14} /> 성공 습관 루틴
                </h3>
                {habits.map(item => <TaskItem key={item.id} item={item} listType="habits" />)}
                
                {/* 루틴 추가 입력창 */}
                <form onSubmit={addTask} className="mt-3 relative">
                  <input
                    type="text"
                    value={newTaskInput}
                    onChange={(e) => setNewTaskInput(e.target.value)}
                    placeholder="+ 새로운 습관 추가하기"
                    className="w-full px-3 py-2 text-sm bg-transparent border-b border-gray-300 focus:border-purple-500 outline-none placeholder-gray-400"
                  />
                </form>
              </div>
            </div>
          )}

          {/* 3. 주간/월간 탭 (일반 리스트) */}
          {(activeTab === 'weekly' || activeTab === 'monthly') && (
            <div>
              {getListByTab().map(item => <TaskItem key={item.id} item={item} listType={activeTab} />)}
              
              <div className="mt-4 p-4 bg-white rounded-xl border border-gray-200">
                <form onSubmit={addTask} className="flex gap-2">
                  <input
                    type="text"
                    value={newTaskInput}
                    onChange={(e) => setNewTaskInput(e.target.value)}
                    placeholder="새로운 목표 추가..."
                    className="flex-1 px-3 py-2 text-sm border-b border-gray-200 focus:outline-none focus:border-purple-500"
                  />
                  <button type="submit" className="text-purple-600 font-medium text-sm">추가</button>
                </form>
              </div>
            </div>
          )}
        </div>
      </div>
      <div className="text-center mt-4 text-xs text-gray-400">
        Designers Growth Note v3.0
      </div>
    </div>
  );
};

export default DesignerGrowthChecklist;