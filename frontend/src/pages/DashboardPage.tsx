import DataGrid, { Column, Pager, Paging } from "devextreme-react/data-grid";
import { useCallback, useEffect, useMemo, useState } from "react";
import EstimateEditorPopup from "../components/estimate/EstimateEditorPopup";
import { useWindowActions } from "../components/layout/windowActions";
import { fetchCustomers, type ManagedCustomer } from "../services/customerService";
import { fetchEstimates, type ManagedEstimate } from "../services/estimateService";
import { fetchItems, type ManagedItem } from "../services/itemService";
import { fetchUsers, type ManagedUser } from "../services/userService";
import { useScreenPermission } from "../stores/permissionStore";
import { showMessage } from "../utils/notify";

const statusLabels: Record<ManagedEstimate["status"], string> = {
  DRAFT: "작성중",
  READY: "발송대기",
  SENT: "발송완료",
  APPROVED: "승인",
  REJECTED: "반려",
  CANCELLED: "취소"
};

const today = () => new Date().toISOString().slice(0, 10);
const monthPrefix = () => today().slice(0, 7);

const sum = (items: ManagedEstimate[]) => items.reduce((total, estimate) => total + Number(estimate.total ?? 0), 0);

export default function DashboardPage() {
  const estimatePermission = useScreenPermission("/estimates");
  const [estimates, setEstimates] = useState<ManagedEstimate[]>([]);
  const [customers, setCustomers] = useState<ManagedCustomer[]>([]);
  const [items, setItems] = useState<ManagedItem[]>([]);
  const [users, setUsers] = useState<ManagedUser[]>([]);
  const [editorEstimate, setEditorEstimate] = useState<ManagedEstimate | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const loadDashboard = useCallback(async () => {
    setIsLoading(true);
    try {
      const [nextEstimates, nextCustomers, nextItems, nextUsers] = await Promise.all([
        fetchEstimates(),
        fetchCustomers(),
        fetchItems(),
        fetchUsers()
      ]);

      setEstimates(nextEstimates);
      setCustomers(nextCustomers);
      setItems(nextItems);
      setUsers(nextUsers);
    } catch (error) {
      showMessage(error instanceof Error ? error.message : "대시보드 정보를 불러오지 못했습니다.", "error");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useWindowActions(
    useMemo(
      () => ({
        clear: () => {
          setEstimates([]);
          setCustomers([]);
          setItems([]);
          setUsers([]);
          setEditorEstimate(null);
        },
        search: loadDashboard,
        print: () => window.print()
      }),
      [loadDashboard]
    )
  );

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const openEstimateDetail = useCallback((estimate: ManagedEstimate) => {
    setEditorEstimate(estimate);
  }, []);

  const dashboard = useMemo(() => {
    const todayValue = today();
    const monthValue = monthPrefix();
    const todayEstimates = estimates.filter((estimate) => estimate.estimateDate === todayValue);
    const monthEstimates = estimates.filter((estimate) => estimate.estimateDate?.startsWith(monthValue));
    const activeCustomers = customers.filter((customer) => customer.useYn === "Y");
    const activeItems = items.filter((item) => item.useYn === "Y");
    const pendingUsers = users.filter((user) => user.useYn === "N");

    const statusRows = Object.entries(statusLabels).map(([status, label]) => {
      const filtered = estimates.filter((estimate) => estimate.status === status);
      return {
        status,
        label,
        count: filtered.length,
        amount: sum(filtered)
      };
    });

    return {
      todayCount: todayEstimates.length,
      todayAmount: sum(todayEstimates),
      monthCount: monthEstimates.length,
      monthAmount: sum(monthEstimates),
      activeCustomerCount: activeCustomers.length,
      activeItemCount: activeItems.length,
      pendingUserCount: pendingUsers.length,
      statusRows,
      recentEstimates: estimates.slice(0, 10)
    };
  }, [customers, estimates, items, users]);

  return (
    <section className="page page--fill dashboard-page">
      <div className="page-header">
        <div>
          <h2>대시보드</h2>
          <p className="page-description">견적 현황과 기준정보 상태를 한눈에 확인합니다.</p>
        </div>
      </div>

      <div className="dashboard-content">
        <div className="dashboard-summary">
          <div className="dashboard-card">
            <span>오늘 견적</span>
            <strong>{dashboard.todayCount.toLocaleString()}</strong>
            <small>{dashboard.todayAmount.toLocaleString()} 원</small>
          </div>
          <div className="dashboard-card">
            <span>이번 달 견적</span>
            <strong>{dashboard.monthCount.toLocaleString()}</strong>
            <small>{dashboard.monthAmount.toLocaleString()} 원</small>
          </div>
          <div className="dashboard-card">
            <span>사용 고객</span>
            <strong>{dashboard.activeCustomerCount.toLocaleString()}</strong>
            <small>고객관리 기준</small>
          </div>
          <div className="dashboard-card">
            <span>사용 품목</span>
            <strong>{dashboard.activeItemCount.toLocaleString()}</strong>
            <small>품목관리 기준</small>
          </div>
          <div className="dashboard-card dashboard-card--warn">
            <span>미승인 사용자</span>
            <strong>{dashboard.pendingUserCount.toLocaleString()}</strong>
            <small>사용여부 미사용</small>
          </div>
        </div>

        <div className="dashboard-panels">
          <section className="grid-panel dashboard-status-panel">
            <div className="grid-panel__title">
              상태별 견적
              <span>{isLoading ? "조회 중" : `총 ${estimates.length.toLocaleString()}건`}</span>
            </div>
            <div className="status-list">
              {dashboard.statusRows.map((row) => (
                <div className="status-row" key={row.status}>
                  <div>
                    <strong>{row.label}</strong>
                    <span>{row.amount.toLocaleString()} 원</span>
                  </div>
                  <em>{row.count.toLocaleString()}</em>
                </div>
              ))}
            </div>
          </section>

          <section className="grid-panel">
            <div className="grid-panel__title">
              최근 견적
              <span>최근 10건</span>
            </div>
            <DataGrid dataSource={dashboard.recentEstimates} keyExpr="estimateId" showBorders columnAutoWidth focusedRowEnabled>
              <Paging defaultPageSize={10} />
              <Pager visible={false} />
              <Column
                dataField="estimateNo"
                caption="견적번호"
                width={170}
                cellRender={(cell) => (
                  <button className="grid-link-button" type="button" onClick={() => openEstimateDetail(cell.data as ManagedEstimate)}>
                    {cell.value}
                  </button>
                )}
              />
              <Column dataField="estimateName" caption="견적서명" minWidth={160} />
              <Column dataField="customerName" caption="고객명" minWidth={160} />
              <Column dataField="managerName" caption="담당자" width={120} />
              <Column dataField="estimateDate" caption="견적일" dataType="date" format="yyyy-MM-dd" width={120} />
              <Column
                dataField="status"
                caption="상태"
                width={110}
                calculateDisplayValue={(row: ManagedEstimate) => statusLabels[row.status] ?? row.status}
              />
              <Column dataField="total" caption="합계" dataType="number" format="#,##0" width={130} cssClass="grid-cell-number" />
            </DataGrid>
          </section>
        </div>
      </div>

      <EstimateEditorPopup
        visible={editorEstimate !== null}
        estimate={editorEstimate}
        onClose={() => setEditorEstimate(null)}
        onSaved={loadDashboard}
        canSave={estimatePermission.save}
      />
    </section>
  );
}
