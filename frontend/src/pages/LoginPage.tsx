import Button from "devextreme-react/button";
import Form, { ButtonItem, SimpleItem } from "devextreme-react/form";
import Popup from "devextreme-react/popup";
import { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { changeRequiredPassword, login, type LoginUser } from "../services/authService";
import { useAuth } from "../stores/authStore";

export default function LoginPage() {
  const navigate = useNavigate();
  const { signIn } = useAuth();
  const panelRef = useRef<HTMLElement | null>(null);
  const [formData, setFormData] = useState({ loginId: "MPLS", password: "MPLS" });
  const [passwordForm, setPasswordForm] = useState({ newPassword: "", passwordConfirm: "" });
  const [resetUser, setResetUser] = useState<LoginUser | null>(null);
  const [resetCredentials, setResetCredentials] = useState({ loginId: "", password: "" });
  const [errorMessage, setErrorMessage] = useState("");
  const [resetMessage, setResetMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isPasswordChanging, setIsPasswordChanging] = useState(false);

  const handleLogin = async () => {
    const inputs = panelRef.current?.querySelectorAll("input");
    const currentLoginId = inputs?.[0]?.value ?? formData.loginId;
    const currentPassword = inputs?.[1]?.value ?? formData.password;
    const credentials = {
      loginId: currentLoginId,
      password: currentPassword
    };

    setFormData(credentials);
    setErrorMessage("");
    setIsLoading(true);

    try {
      const user = await login(credentials);
      if (user.passwordResetRequired) {
        setResetUser(user);
        setResetCredentials(credentials);
        setPasswordForm({ newPassword: "", passwordConfirm: "" });
        setResetMessage("초기화된 비밀번호입니다. 새 비밀번호로 변경해야 로그인할 수 있습니다.");
        return;
      }
      signIn(user);
      navigate("/dashboard", { replace: true });
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "로그인에 실패했습니다.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleRequiredPasswordChange = async () => {
    if (!passwordForm.newPassword || !passwordForm.passwordConfirm) {
      setResetMessage("새 비밀번호와 비밀번호 확인을 입력하세요.");
      return;
    }

    if (passwordForm.newPassword !== passwordForm.passwordConfirm) {
      setResetMessage("새 비밀번호와 비밀번호 확인이 일치하지 않습니다.");
      return;
    }

    setIsPasswordChanging(true);
    setResetMessage("비밀번호를 변경 중입니다.");

    try {
      const user = await changeRequiredPassword({
        loginId: resetCredentials.loginId,
        currentPassword: resetCredentials.password,
        newPassword: passwordForm.newPassword
      });
      signIn(user);
      setResetUser(null);
      navigate("/dashboard", { replace: true });
    } catch (error) {
      setResetMessage(error instanceof Error ? error.message : "비밀번호를 변경하지 못했습니다.");
    } finally {
      setIsPasswordChanging(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-backdrop">
        <div className="login-brand">
          <span className="login-brand__eyebrow">MPLS Estimate Suite</span>
          <h1>견적서 관리</h1>
          <p>견적 등록부터 출력까지 안정적으로 관리하는 업무 플랫폼입니다.</p>
          <div className="login-brand__meta" aria-hidden="true">
            <span>Estimate</span>
            <span>Customer</span>
            <span>Permission</span>
          </div>
        </div>
      </div>

      <Popup
        visible={!resetUser}
        showTitle={false}
        showCloseButton={false}
        dragEnabled={false}
        hideOnOutsideClick={false}
        width="min(420px, calc(100vw - 32px))"
        height="auto"
        wrapperAttr={{ class: "login-popup-wrapper" }}
      >
        <section className="login-panel" ref={panelRef}>
          <h2>로그인</h2>
          <p>MPLS 계정으로 시작하세요.</p>
          {errorMessage && <div className="login-error">{errorMessage}</div>}
          <Form
            formData={formData}
            labelLocation="top"
          >
            <SimpleItem
              dataField="loginId"
              label={{ text: "아이디" }}
              editorOptions={{
                placeholder: "아이디",
                value: formData.loginId,
                onValueChanged: (event: { value: string }) =>
                  setFormData((current) => ({ ...current, loginId: event.value }))
              }}
            />
            <SimpleItem
              dataField="password"
              label={{ text: "비밀번호" }}
              editorOptions={{
                mode: "password",
                placeholder: "비밀번호",
                value: formData.password,
                onEnterKey: () => {
                  if (!isLoading) {
                    handleLogin();
                  }
                },
                onKeyDown: (event: { event?: KeyboardEvent }) => {
                  if (event.event?.key === "Enter" && !isLoading) {
                    event.event.preventDefault();
                    handleLogin();
                  }
                },
                onValueChanged: (event: { value: string }) =>
                  setFormData((current) => ({ ...current, password: event.value }))
              }}
            />
            <ButtonItem
              buttonOptions={{
                text: "로그인",
                type: "default",
                stylingMode: "contained",
                width: "100%",
                disabled: isLoading,
                onClick: handleLogin
              }}
            />
          </Form>
          <div className="login-actions">
            <Button
              text="회원가입"
              stylingMode="text"
              disabled={isLoading}
              onClick={() => navigate("/signup")}
            />
          </div>
        </section>
      </Popup>

      <Popup
        visible={!!resetUser}
        title="비밀번호 변경 필요"
        showCloseButton={false}
        dragEnabled={false}
        hideOnOutsideClick={false}
        width="min(420px, calc(100vw - 32px))"
        height="auto"
      >
        <section className="dialog-panel">
          {resetMessage && <div className="login-message login-info">{resetMessage}</div>}
          <Form formData={passwordForm} labelLocation="top">
            <SimpleItem
              dataField="newPassword"
              label={{ text: "새 비밀번호" }}
              editorOptions={{
                mode: "password",
                placeholder: "새 비밀번호",
                value: passwordForm.newPassword,
                onValueChanged: (event: { value: string }) =>
                  setPasswordForm((current) => ({ ...current, newPassword: event.value }))
              }}
            />
            <SimpleItem
              dataField="passwordConfirm"
              label={{ text: "비밀번호 확인" }}
              editorOptions={{
                mode: "password",
                placeholder: "비밀번호 확인",
                value: passwordForm.passwordConfirm,
                onValueChanged: (event: { value: string }) =>
                  setPasswordForm((current) => ({ ...current, passwordConfirm: event.value }))
              }}
            />
            <ButtonItem
              buttonOptions={{
                text: isPasswordChanging ? "변경 중..." : "비밀번호 변경 후 로그인",
                type: "default",
                stylingMode: "contained",
                width: "100%",
                disabled: isPasswordChanging,
                onClick: handleRequiredPasswordChange
              }}
            />
          </Form>
        </section>
      </Popup>
    </div>
  );
}
