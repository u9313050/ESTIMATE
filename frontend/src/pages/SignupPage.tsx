import Button from "devextreme-react/button";
import Form, { ButtonItem, SimpleItem } from "devextreme-react/form";
import Popup from "devextreme-react/popup";
import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { signup } from "../services/authService";

type SignupFormData = {
  loginId: string;
  password: string;
  passwordConfirm: string;
  userName: string;
  email: string;
};

const createInitialFormData = (): SignupFormData => ({
  loginId: "",
  password: "",
  passwordConfirm: "",
  userName: "",
  email: ""
});

const wait = (milliseconds: number) =>
  new Promise((resolve) => {
    window.setTimeout(resolve, milliseconds);
  });

export default function SignupPage() {
  const navigate = useNavigate();
  const panelRef = useRef<HTMLElement | null>(null);
  const [formData, setFormData] = useState<SignupFormData>(createInitialFormData);
  const [formKey, setFormKey] = useState(0);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState<"error" | "success" | "info">("error");
  const [isLoading, setIsLoading] = useState(false);

  const resetSignupFields = () => {
    setFormData(createInitialFormData());
    setFormKey((current) => current + 1);
  };

  useEffect(() => {
    resetSignupFields();
    setMessage("");
    setMessageType("error");
    setIsLoading(false);
  }, []);

  const readCurrentFormData = (): SignupFormData => {
    const inputs = panelRef.current?.querySelectorAll("input");

    return {
      loginId: inputs?.[0]?.value ?? formData.loginId,
      password: inputs?.[1]?.value ?? formData.password,
      passwordConfirm: inputs?.[2]?.value ?? formData.passwordConfirm,
      userName: inputs?.[3]?.value ?? formData.userName,
      email: inputs?.[4]?.value ?? formData.email
    };
  };

  const handleSignup = async () => {
    const current = readCurrentFormData();
    setFormData(current);
    setMessage("");
    setMessageType("error");

    if (!current.loginId || !current.password || !current.passwordConfirm || !current.userName) {
      setMessageType("error");
      setMessage("아이디, 비밀번호, 비밀번호 확인, 이름을 입력하세요.");
      return;
    }

    if (current.password !== current.passwordConfirm) {
      setMessageType("error");
      setMessage("비밀번호와 비밀번호 확인이 일치하지 않습니다.");
      return;
    }

    setIsLoading(true);
    setMessageType("info");
    setMessage("회원가입을 처리 중입니다. 잠시만 기다려주세요.");

    try {
      await Promise.all([
        signup({
          loginId: current.loginId,
          password: current.password,
          userName: current.userName,
          email: current.email
        }),
        wait(500)
      ]);
      resetSignupFields();
      setMessageType("success");
      setMessage("회원가입 신청이 완료되었습니다. 관리자가 사용으로 변경한 뒤 로그인할 수 있습니다.");
    } catch (error) {
      setMessageType("error");
      setMessage(error instanceof Error ? error.message : "회원가입에 실패했습니다.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-backdrop">
        <div className="login-brand">
          <span className="login-brand__eyebrow">MPLS Estimate Suite</span>
          <h1>회원가입</h1>
          <p>사용자 계정을 등록하고 화면별 권한 기준으로 업무를 시작합니다.</p>
          <div className="login-brand__meta" aria-hidden="true">
            <span>User</span>
            <span>Screen</span>
            <span>Access</span>
          </div>
        </div>
      </div>

      <Popup
        visible
        showTitle={false}
        showCloseButton={false}
        dragEnabled={false}
        hideOnOutsideClick={false}
        width="min(460px, calc(100vw - 32px))"
        height="auto"
        wrapperAttr={{ class: "login-popup-wrapper" }}
      >
        <section className="login-panel" ref={panelRef}>
          <h2>회원가입</h2>
          <p>계정 정보를 입력하세요.</p>
          {message && <div className={`login-message login-${messageType}`}>{message}</div>}
          <Form key={formKey} formData={formData} labelLocation="top">
            <SimpleItem
              dataField="loginId"
              label={{ text: "아이디" }}
              editorOptions={{
                placeholder: "아이디",
                value: formData.loginId,
                inputAttr: {
                  autoComplete: "off",
                  name: "signup-login-id"
                },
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
                inputAttr: {
                  autoComplete: "new-password",
                  name: "signup-password"
                },
                onValueChanged: (event: { value: string }) =>
                  setFormData((current) => ({ ...current, password: event.value }))
              }}
            />
            <SimpleItem
              dataField="passwordConfirm"
              label={{ text: "비밀번호 확인" }}
              editorOptions={{
                mode: "password",
                placeholder: "비밀번호 확인",
                value: formData.passwordConfirm,
                inputAttr: {
                  autoComplete: "new-password",
                  name: "signup-password-confirm"
                },
                onValueChanged: (event: { value: string }) =>
                  setFormData((current) => ({ ...current, passwordConfirm: event.value }))
              }}
            />
            <SimpleItem
              dataField="userName"
              label={{ text: "이름" }}
              editorOptions={{
                placeholder: "이름",
                value: formData.userName,
                inputAttr: {
                  autoComplete: "off",
                  name: "signup-user-name"
                },
                onValueChanged: (event: { value: string }) =>
                  setFormData((current) => ({ ...current, userName: event.value }))
              }}
            />
            <SimpleItem
              dataField="email"
              label={{ text: "이메일" }}
              editorOptions={{
                placeholder: "이메일",
                value: formData.email,
                inputAttr: {
                  autoComplete: "off",
                  name: "signup-email"
                },
                onValueChanged: (event: { value: string }) =>
                  setFormData((current) => ({ ...current, email: event.value }))
              }}
            />
            <ButtonItem
              buttonOptions={{
                text: isLoading ? "처리 중..." : "가입 신청",
                type: "default",
                stylingMode: "contained",
                width: "100%",
                disabled: isLoading,
                onClick: handleSignup
              }}
            />
          </Form>
          <div className="login-actions">
            <Button
              text="로그인으로 돌아가기"
              stylingMode="text"
              disabled={isLoading}
              onClick={() => navigate("/login")}
            />
          </div>
        </section>
      </Popup>
    </div>
  );
}
