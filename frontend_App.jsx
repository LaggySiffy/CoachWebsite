HTTP/1.1 200 OK
Vary: Origin
Content-Type: text/javascript
Cache-Control: no-cache
Etag: W/"2224-e6+ChcbjKXRfQunP4HI2as39G6Y"
Date: Fri, 19 Jun 2026 21:13:07 GMT
Connection: keep-alive
Keep-Alive: timeout=5
Content-Length: 17239

import { createHotContext as __vite__createHotContext } from "/@vite/client";import.meta.hot = __vite__createHotContext("/src/App.jsx");const React = __vite__cjsImport0_react; const useState = __vite__cjsImport0_react["useState"]; const useEffect = __vite__cjsImport0_react["useEffect"];const _jsxDEV = __vite__cjsImport6_react_jsxDevRuntime["jsxDEV"];import __vite__cjsImport0_react from "/node_modules/.vite/deps/react.js?v=ab0761bb";
import RegisterGym from "/src/components/RegisterGym.jsx";
import OwnerDashboardPanel from "/src/components/OwnerDashboardPanel.jsx";
import AdminDashboardPanel from "/src/components/AdminDashboardPanel.jsx";
import PublicGuestPage from "/src/pages/PublicGuestPage.jsx";
import PortalLogin from "/src/pages/PortalLogin.jsx";
var _jsxFileName = "C:/Users/Paulo Joaquin/OneDrive/Documents/Coach/CoachWebsite/frontend/src/App.jsx";
import __vite__cjsImport6_react_jsxDevRuntime from "/node_modules/.vite/deps/react_jsx-dev-runtime.js?v=ab0761bb";
var _s = $RefreshSig$();
function App() {
	_s();
	const [email, setEmail] = useState("");
	const [password, setPassword] = useState("");
	const [error, setError] = useState("");
	const [loading, setLoading] = useState(false);
	const [token, setToken] = useState(localStorage.getItem("token") || "");
	const [user, setUser] = useState(() => {
		try {
			return JSON.parse(localStorage.getItem("user")) || null;
		} catch {
			return null;
		}
	});
	const [showAuth, setShowAuth] = useState(false);
	const [isRegistering, setIsRegistering] = useState(false);
	useEffect(() => {
		if (!token) {
			setUser(null);
			localStorage.removeItem("token");
			localStorage.removeItem("user");
		}
	}, [token]);
	const handleLogout = () => {
		localStorage.removeItem("token");
		localStorage.removeItem("user");
		setToken("");
		setUser(null);
		setEmail("");
		setPassword("");
		setShowAuth(false);
		setIsRegistering(false);
	};
	const openPortal = () => setShowAuth(true);
	const openRegister = () => {
		setIsRegistering(true);
		setShowAuth(true);
	};
	if (token && user) {
		return /* @__PURE__ */ _jsxDEV("div", {
			className: "min-h-screen bg-slate-950 text-slate-100 p-6 md:p-12",
			children: /* @__PURE__ */ _jsxDEV("div", {
				className: "max-w-6xl mx-auto",
				children: [
					/* @__PURE__ */ _jsxDEV("div", {
						className: "flex flex-col md:flex-row md:items-center md:justify-between border-b border-slate-800 pb-6 mb-8 gap-4",
						children: [/* @__PURE__ */ _jsxDEV("div", { children: [/* @__PURE__ */ _jsxDEV("h1", {
							className: "text-3xl font-black tracking-tight text-white",
							children: "Agimat Management System"
						}, void 0, false, {
							fileName: _jsxFileName,
							lineNumber: 51,
							columnNumber: 15
						}, this), /* @__PURE__ */ _jsxDEV("p", {
							className: "text-slate-400 text-sm mt-1",
							children: ["Logged in as: ", /* @__PURE__ */ _jsxDEV("span", {
								className: "text-blue-400 font-semibold capitalize",
								children: [
									user.first_name,
									" (",
									user.role,
									")"
								]
							}, void 0, true, {
								fileName: _jsxFileName,
								lineNumber: 52,
								columnNumber: 72
							}, this)]
						}, void 0, true, {
							fileName: _jsxFileName,
							lineNumber: 52,
							columnNumber: 15
						}, this)] }, void 0, true, {
							fileName: _jsxFileName,
							lineNumber: 50,
							columnNumber: 13
						}, this), /* @__PURE__ */ _jsxDEV("button", {
							onClick: handleLogout,
							className: "bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 font-medium py-2 px-4 rounded-xl transition text-sm self-start md:self-auto",
							children: "Log Out Session"
						}, void 0, false, {
							fileName: _jsxFileName,
							lineNumber: 54,
							columnNumber: 13
						}, this)]
					}, void 0, true, {
						fileName: _jsxFileName,
						lineNumber: 49,
						columnNumber: 11
					}, this),
					(user.role === "owner" || user.role === "coach") && /* @__PURE__ */ _jsxDEV(OwnerDashboardPanel, {
						user,
						token
					}, void 0, false, {
						fileName: _jsxFileName,
						lineNumber: 57,
						columnNumber: 64
					}, this),
					user.role === "parent" && /* @__PURE__ */ _jsxDEV("div", {
						className: "bg-slate-900 border border-slate-800 rounded-2xl p-8 text-center",
						children: [/* @__PURE__ */ _jsxDEV("h3", {
							className: "text-xl font-bold text-white mb-2",
							children: "Welcome to the Parent Portal"
						}, void 0, false, {
							fileName: _jsxFileName,
							lineNumber: 60,
							columnNumber: 15
						}, this), /* @__PURE__ */ _jsxDEV("p", {
							className: "text-slate-400 text-sm max-w-md mx-auto",
							children: "Manage schedules, registrations, and view receipts."
						}, void 0, false, {
							fileName: _jsxFileName,
							lineNumber: 61,
							columnNumber: 15
						}, this)]
					}, void 0, true, {
						fileName: _jsxFileName,
						lineNumber: 59,
						columnNumber: 13
					}, this),
					user.role === "admin" && /* @__PURE__ */ _jsxDEV(AdminDashboardPanel, { token }, void 0, false, {
						fileName: _jsxFileName,
						lineNumber: 64,
						columnNumber: 37
					}, this)
				]
			}, void 0, true, {
				fileName: _jsxFileName,
				lineNumber: 48,
				columnNumber: 9
			}, this)
		}, void 0, false, {
			fileName: _jsxFileName,
			lineNumber: 47,
			columnNumber: 7
		}, this);
	}
	// Public / auth views
	return /* @__PURE__ */ _jsxDEV("div", {
		className: "min-h-screen bg-slate-950 text-slate-100 p-6 md:p-12",
		children: /* @__PURE__ */ _jsxDEV("div", {
			className: "max-w-6xl mx-auto",
			children: !showAuth ? /* @__PURE__ */ _jsxDEV(PublicGuestPage, { onEnterPortal: openPortal }, void 0, false, {
				fileName: _jsxFileName,
				lineNumber: 75,
				columnNumber: 11
			}, this) : /* @__PURE__ */ _jsxDEV("div", {
				className: "max-w-4xl mx-auto",
				children: !isRegistering ? /* @__PURE__ */ _jsxDEV(PortalLogin, {
					email,
					setEmail,
					password,
					setPassword,
					error,
					setError,
					loading,
					setLoading,
					setToken,
					setUser,
					onRegister: openRegister
				}, void 0, false, {
					fileName: _jsxFileName,
					lineNumber: 79,
					columnNumber: 15
				}, this) : /* @__PURE__ */ _jsxDEV("div", { children: [/* @__PURE__ */ _jsxDEV(RegisterGym, { onDone: () => {
					setIsRegistering(false);
					setShowAuth(false);
				} }, void 0, false, {
					fileName: _jsxFileName,
					lineNumber: 94,
					columnNumber: 17
				}, this), /* @__PURE__ */ _jsxDEV("div", {
					className: "mt-4 text-center",
					children: /* @__PURE__ */ _jsxDEV("button", {
						onClick: () => setIsRegistering(false),
						className: "text-slate-400 text-sm hover:underline",
						children: "Back to Sign In"
					}, void 0, false, {
						fileName: _jsxFileName,
						lineNumber: 96,
						columnNumber: 19
					}, this)
				}, void 0, false, {
					fileName: _jsxFileName,
					lineNumber: 95,
					columnNumber: 17
				}, this)] }, void 0, true, {
					fileName: _jsxFileName,
					lineNumber: 93,
					columnNumber: 15
				}, this)
			}, void 0, false, {
				fileName: _jsxFileName,
				lineNumber: 77,
				columnNumber: 11
			}, this)
		}, void 0, false, {
			fileName: _jsxFileName,
			lineNumber: 73,
			columnNumber: 7
		}, this)
	}, void 0, false, {
		fileName: _jsxFileName,
		lineNumber: 72,
		columnNumber: 5
	}, this);
}
_s(App, "MBoVoILHPKQItc4ZgLtNPb2lLcY=");
_c = App;
export default App;
var _c;
$RefreshReg$(_c, "App");
import * as RefreshRuntime from "/@react-refresh";
const inWebWorker = typeof WorkerGlobalScope !== 'undefined' && self instanceof WorkerGlobalScope;
import * as __vite_react_currentExports from "/src/App.jsx?t=1781903580962";
if (import.meta.hot && !inWebWorker) {
  if (!window.$RefreshReg$) {
    throw new Error(
      "@vitejs/plugin-react can't detect preamble. Something is wrong."
    );
  }

  const currentExports = __vite_react_currentExports;
  queueMicrotask(() => {
    RefreshRuntime.registerExportsForReactRefresh("C:/Users/Paulo Joaquin/OneDrive/Documents/Coach/CoachWebsite/frontend/src/App.jsx", currentExports);
    import.meta.hot.accept((nextExports) => {
      if (!nextExports) return;
      const invalidateMessage = RefreshRuntime.validateRefreshBoundaryAndEnqueueUpdate("C:/Users/Paulo Joaquin/OneDrive/Documents/Coach/CoachWebsite/frontend/src/App.jsx", currentExports, nextExports);
      if (invalidateMessage) import.meta.hot.invalidate(invalidateMessage);
    });
  });
}
function $RefreshReg$(type, id) { return RefreshRuntime.register(type, "C:/Users/Paulo Joaquin/OneDrive/Documents/Coach/CoachWebsite/frontend/src/App.jsx" + ' ' + id); }
function $RefreshSig$() { return RefreshRuntime.createSignatureFunctionForTransform(); }

//# sourceMappingURL=data:application/json;base64,eyJtYXBwaW5ncyI6IkFBQUEsT0FBTyxTQUFTLFVBQVUsaUJBQWlCO0FBQzNDLE9BQU8saUJBQWlCO0FBQ3hCLE9BQU8seUJBQXlCO0FBQ2hDLE9BQU8seUJBQXlCO0FBQ2hDLE9BQU8scUJBQXFCO0FBQzVCLE9BQU8saUJBQWlCOzs7O0FBRXhCLFNBQVMsTUFBTTs7Q0FDYixNQUFNLENBQUMsT0FBTyxZQUFZLFNBQVMsRUFBRTtDQUNyQyxNQUFNLENBQUMsVUFBVSxlQUFlLFNBQVMsRUFBRTtDQUMzQyxNQUFNLENBQUMsT0FBTyxZQUFZLFNBQVMsRUFBRTtDQUNyQyxNQUFNLENBQUMsU0FBUyxjQUFjLFNBQVMsS0FBSztDQUM1QyxNQUFNLENBQUMsT0FBTyxZQUFZLFNBQVMsYUFBYSxRQUFRLE9BQU8sS0FBSyxFQUFFO0NBQ3RFLE1BQU0sQ0FBQyxNQUFNLFdBQVcsZUFBZTtFQUNyQyxJQUFJO0dBQ0YsT0FBTyxLQUFLLE1BQU0sYUFBYSxRQUFRLE1BQU0sQ0FBQyxLQUFLO0VBQ3JELFFBQVE7R0FBRSxPQUFPO0VBQU07Q0FDekIsQ0FBQztDQUVELE1BQU0sQ0FBQyxVQUFVLGVBQWUsU0FBUyxLQUFLO0NBQzlDLE1BQU0sQ0FBQyxlQUFlLG9CQUFvQixTQUFTLEtBQUs7Q0FFeEQsZ0JBQWdCO0VBQ2QsSUFBSSxDQUFDLE9BQU87R0FDVixRQUFRLElBQUk7R0FDWixhQUFhLFdBQVcsT0FBTztHQUMvQixhQUFhLFdBQVcsTUFBTTtFQUNoQztDQUNGLEdBQUcsQ0FBQyxLQUFLLENBQUM7Q0FFVixNQUFNLHFCQUFxQjtFQUN6QixhQUFhLFdBQVcsT0FBTztFQUMvQixhQUFhLFdBQVcsTUFBTTtFQUM5QixTQUFTLEVBQUU7RUFDWCxRQUFRLElBQUk7RUFDWixTQUFTLEVBQUU7RUFDWCxZQUFZLEVBQUU7RUFDZCxZQUFZLEtBQUs7RUFDakIsaUJBQWlCLEtBQUs7Q0FDeEI7Q0FFQSxNQUFNLG1CQUFtQixZQUFZLElBQUk7Q0FDekMsTUFBTSxxQkFBcUI7RUFBRSxpQkFBaUIsSUFBSTtFQUFHLFlBQVksSUFBSTtDQUFHO0NBRXhFLElBQUksU0FBUyxNQUFNO0VBQ2pCLE9BQ0Usd0JBQUMsT0FBRDtHQUFLLFdBQVU7YUFDYix3QkFBQyxPQUFEO0lBQUssV0FBVTtjQUFmO0tBQ0Usd0JBQUMsT0FBRDtNQUFLLFdBQVU7Z0JBQWYsQ0FDRSx3QkFBQyxPQUFELGFBQ0Usd0JBQUMsTUFBRDtPQUFJLFdBQVU7aUJBQWdEO01BQTRCOzs7O2dCQUMxRix3QkFBQyxLQUFEO09BQUcsV0FBVTtpQkFBYixDQUEyQyxrQkFBYyx3QkFBQyxRQUFEO1FBQU0sV0FBVTtrQkFBaEI7U0FBMEQsS0FBSztTQUFXO1NBQUcsS0FBSztTQUFLO1FBQU87Ozs7O2VBQUk7Ozs7O2NBQ3hKOzs7O2dCQUNMLHdCQUFDLFVBQUQ7T0FBUSxTQUFTO09BQWMsV0FBVTtpQkFBcUo7TUFBdUI7Ozs7Y0FDbE47Ozs7OztNQUVILEtBQUssU0FBUyxXQUFXLEtBQUssU0FBUyxZQUFZLHdCQUFDLHFCQUFEO01BQTJCO01BQWE7S0FBUTs7Ozs7S0FDcEcsS0FBSyxTQUFTLFlBQ2Isd0JBQUMsT0FBRDtNQUFLLFdBQVU7Z0JBQWYsQ0FDRSx3QkFBQyxNQUFEO09BQUksV0FBVTtpQkFBb0M7TUFBZ0M7Ozs7Z0JBQ2xGLHdCQUFDLEtBQUQ7T0FBRyxXQUFVO2lCQUEwQztNQUFzRDs7OztjQUMxRzs7Ozs7O0tBRU4sS0FBSyxTQUFTLFdBQVcsd0JBQUMscUJBQUQsRUFBNEIsTUFBUTs7Ozs7SUFDM0Q7Ozs7OztFQUNGOzs7OztDQUVUOztDQUdBLE9BQ0Usd0JBQUMsT0FBRDtFQUFLLFdBQVU7WUFDYix3QkFBQyxPQUFEO0dBQUssV0FBVTthQUNaLENBQUMsV0FDQSx3QkFBQyxpQkFBRCxFQUFpQixlQUFlLFdBQWE7Ozs7Y0FFN0Msd0JBQUMsT0FBRDtJQUFLLFdBQVU7Y0FDWixDQUFDLGdCQUNBLHdCQUFDLGFBQUQ7S0FDUztLQUNHO0tBQ0E7S0FDRztLQUNOO0tBQ0c7S0FDRDtLQUNHO0tBQ0Y7S0FDRDtLQUNULFlBQVk7SUFDYjs7OztlQUVELHdCQUFDLE9BQUQsYUFDRSx3QkFBQyxhQUFELEVBQWEsY0FBYztLQUFFLGlCQUFpQixLQUFLO0tBQUcsWUFBWSxLQUFLO0lBQUcsRUFBSTs7OztjQUM5RSx3QkFBQyxPQUFEO0tBQUssV0FBVTtlQUNiLHdCQUFDLFVBQUQ7TUFBUSxlQUFlLGlCQUFpQixLQUFLO01BQUcsV0FBVTtnQkFBeUM7S0FBdUI7Ozs7O0lBQ3ZIOzs7O1lBQ0Y7Ozs7O0dBRUo7Ozs7O0VBRUo7Ozs7O0NBQ0Y7Ozs7O0FBRVQ7OztBQUVBLGVBQWUiLCJuYW1lcyI6W10sInNvdXJjZXMiOlsiQXBwLmpzeCJdLCJ2ZXJzaW9uIjozLCJzb3VyY2VzQ29udGVudCI6WyJpbXBvcnQgUmVhY3QsIHsgdXNlU3RhdGUsIHVzZUVmZmVjdCB9IGZyb20gJ3JlYWN0JztcbmltcG9ydCBSZWdpc3Rlckd5bSBmcm9tICcuL2NvbXBvbmVudHMvUmVnaXN0ZXJHeW0nO1xuaW1wb3J0IE93bmVyRGFzaGJvYXJkUGFuZWwgZnJvbSAnLi9jb21wb25lbnRzL093bmVyRGFzaGJvYXJkUGFuZWwnO1xuaW1wb3J0IEFkbWluRGFzaGJvYXJkUGFuZWwgZnJvbSAnLi9jb21wb25lbnRzL0FkbWluRGFzaGJvYXJkUGFuZWwnO1xuaW1wb3J0IFB1YmxpY0d1ZXN0UGFnZSBmcm9tICcuL3BhZ2VzL1B1YmxpY0d1ZXN0UGFnZSc7XG5pbXBvcnQgUG9ydGFsTG9naW4gZnJvbSAnLi9wYWdlcy9Qb3J0YWxMb2dpbic7XG5cbmZ1bmN0aW9uIEFwcCgpIHtcbiAgY29uc3QgW2VtYWlsLCBzZXRFbWFpbF0gPSB1c2VTdGF0ZSgnJyk7XG4gIGNvbnN0IFtwYXNzd29yZCwgc2V0UGFzc3dvcmRdID0gdXNlU3RhdGUoJycpO1xuICBjb25zdCBbZXJyb3IsIHNldEVycm9yXSA9IHVzZVN0YXRlKCcnKTtcbiAgY29uc3QgW2xvYWRpbmcsIHNldExvYWRpbmddID0gdXNlU3RhdGUoZmFsc2UpO1xuICBjb25zdCBbdG9rZW4sIHNldFRva2VuXSA9IHVzZVN0YXRlKGxvY2FsU3RvcmFnZS5nZXRJdGVtKCd0b2tlbicpIHx8ICcnKTtcbiAgY29uc3QgW3VzZXIsIHNldFVzZXJdID0gdXNlU3RhdGUoKCkgPT4ge1xuICAgIHRyeSB7XG4gICAgICByZXR1cm4gSlNPTi5wYXJzZShsb2NhbFN0b3JhZ2UuZ2V0SXRlbSgndXNlcicpKSB8fCBudWxsO1xuICAgIH0gY2F0Y2ggeyByZXR1cm4gbnVsbDsgfVxuICB9KTtcblxuICBjb25zdCBbc2hvd0F1dGgsIHNldFNob3dBdXRoXSA9IHVzZVN0YXRlKGZhbHNlKTtcbiAgY29uc3QgW2lzUmVnaXN0ZXJpbmcsIHNldElzUmVnaXN0ZXJpbmddID0gdXNlU3RhdGUoZmFsc2UpO1xuXG4gIHVzZUVmZmVjdCgoKSA9PiB7XG4gICAgaWYgKCF0b2tlbikge1xuICAgICAgc2V0VXNlcihudWxsKTtcbiAgICAgIGxvY2FsU3RvcmFnZS5yZW1vdmVJdGVtKCd0b2tlbicpO1xuICAgICAgbG9jYWxTdG9yYWdlLnJlbW92ZUl0ZW0oJ3VzZXInKTtcbiAgICB9XG4gIH0sIFt0b2tlbl0pO1xuXG4gIGNvbnN0IGhhbmRsZUxvZ291dCA9ICgpID0+IHtcbiAgICBsb2NhbFN0b3JhZ2UucmVtb3ZlSXRlbSgndG9rZW4nKTtcbiAgICBsb2NhbFN0b3JhZ2UucmVtb3ZlSXRlbSgndXNlcicpO1xuICAgIHNldFRva2VuKCcnKTtcbiAgICBzZXRVc2VyKG51bGwpO1xuICAgIHNldEVtYWlsKCcnKTtcbiAgICBzZXRQYXNzd29yZCgnJyk7XG4gICAgc2V0U2hvd0F1dGgoZmFsc2UpO1xuICAgIHNldElzUmVnaXN0ZXJpbmcoZmFsc2UpO1xuICB9O1xuXG4gIGNvbnN0IG9wZW5Qb3J0YWwgPSAoKSA9PiBzZXRTaG93QXV0aCh0cnVlKTtcbiAgY29uc3Qgb3BlblJlZ2lzdGVyID0gKCkgPT4geyBzZXRJc1JlZ2lzdGVyaW5nKHRydWUpOyBzZXRTaG93QXV0aCh0cnVlKTsgfTtcblxuICBpZiAodG9rZW4gJiYgdXNlcikge1xuICAgIHJldHVybiAoXG4gICAgICA8ZGl2IGNsYXNzTmFtZT1cIm1pbi1oLXNjcmVlbiBiZy1zbGF0ZS05NTAgdGV4dC1zbGF0ZS0xMDAgcC02IG1kOnAtMTJcIj5cbiAgICAgICAgPGRpdiBjbGFzc05hbWU9XCJtYXgtdy02eGwgbXgtYXV0b1wiPlxuICAgICAgICAgIDxkaXYgY2xhc3NOYW1lPVwiZmxleCBmbGV4LWNvbCBtZDpmbGV4LXJvdyBtZDppdGVtcy1jZW50ZXIgbWQ6anVzdGlmeS1iZXR3ZWVuIGJvcmRlci1iIGJvcmRlci1zbGF0ZS04MDAgcGItNiBtYi04IGdhcC00XCI+XG4gICAgICAgICAgICA8ZGl2PlxuICAgICAgICAgICAgICA8aDEgY2xhc3NOYW1lPVwidGV4dC0zeGwgZm9udC1ibGFjayB0cmFja2luZy10aWdodCB0ZXh0LXdoaXRlXCI+QWdpbWF0IE1hbmFnZW1lbnQgU3lzdGVtPC9oMT5cbiAgICAgICAgICAgICAgPHAgY2xhc3NOYW1lPVwidGV4dC1zbGF0ZS00MDAgdGV4dC1zbSBtdC0xXCI+TG9nZ2VkIGluIGFzOiA8c3BhbiBjbGFzc05hbWU9XCJ0ZXh0LWJsdWUtNDAwIGZvbnQtc2VtaWJvbGQgY2FwaXRhbGl6ZVwiPnt1c2VyLmZpcnN0X25hbWV9ICh7dXNlci5yb2xlfSk8L3NwYW4+PC9wPlxuICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICA8YnV0dG9uIG9uQ2xpY2s9e2hhbmRsZUxvZ291dH0gY2xhc3NOYW1lPVwiYmctc2xhdGUtOTAwIGhvdmVyOmJnLXNsYXRlLTgwMCBib3JkZXIgYm9yZGVyLXNsYXRlLTgwMCB0ZXh0LXNsYXRlLTMwMCBmb250LW1lZGl1bSBweS0yIHB4LTQgcm91bmRlZC14bCB0cmFuc2l0aW9uIHRleHQtc20gc2VsZi1zdGFydCBtZDpzZWxmLWF1dG9cIj5Mb2cgT3V0IFNlc3Npb248L2J1dHRvbj5cbiAgICAgICAgICA8L2Rpdj5cblxuICAgICAgICAgIHsodXNlci5yb2xlID09PSAnb3duZXInIHx8IHVzZXIucm9sZSA9PT0gJ2NvYWNoJykgJiYgPE93bmVyRGFzaGJvYXJkUGFuZWwgdXNlcj17dXNlcn0gdG9rZW49e3Rva2VufSAvPn1cbiAgICAgICAgICB7dXNlci5yb2xlID09PSAncGFyZW50JyAmJiAoXG4gICAgICAgICAgICA8ZGl2IGNsYXNzTmFtZT1cImJnLXNsYXRlLTkwMCBib3JkZXIgYm9yZGVyLXNsYXRlLTgwMCByb3VuZGVkLTJ4bCBwLTggdGV4dC1jZW50ZXJcIj5cbiAgICAgICAgICAgICAgPGgzIGNsYXNzTmFtZT1cInRleHQteGwgZm9udC1ib2xkIHRleHQtd2hpdGUgbWItMlwiPldlbGNvbWUgdG8gdGhlIFBhcmVudCBQb3J0YWw8L2gzPlxuICAgICAgICAgICAgICA8cCBjbGFzc05hbWU9XCJ0ZXh0LXNsYXRlLTQwMCB0ZXh0LXNtIG1heC13LW1kIG14LWF1dG9cIj5NYW5hZ2Ugc2NoZWR1bGVzLCByZWdpc3RyYXRpb25zLCBhbmQgdmlldyByZWNlaXB0cy48L3A+XG4gICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICApfVxuICAgICAgICAgIHt1c2VyLnJvbGUgPT09ICdhZG1pbicgJiYgPEFkbWluRGFzaGJvYXJkUGFuZWwgdG9rZW49e3Rva2VufSAvPn1cbiAgICAgICAgPC9kaXY+XG4gICAgICA8L2Rpdj5cbiAgICApO1xuICB9XG5cbiAgLy8gUHVibGljIC8gYXV0aCB2aWV3c1xuICByZXR1cm4gKFxuICAgIDxkaXYgY2xhc3NOYW1lPVwibWluLWgtc2NyZWVuIGJnLXNsYXRlLTk1MCB0ZXh0LXNsYXRlLTEwMCBwLTYgbWQ6cC0xMlwiPlxuICAgICAgPGRpdiBjbGFzc05hbWU9XCJtYXgtdy02eGwgbXgtYXV0b1wiPlxuICAgICAgICB7IXNob3dBdXRoID8gKFxuICAgICAgICAgIDxQdWJsaWNHdWVzdFBhZ2Ugb25FbnRlclBvcnRhbD17b3BlblBvcnRhbH0gLz5cbiAgICAgICAgKSA6IChcbiAgICAgICAgICA8ZGl2IGNsYXNzTmFtZT1cIm1heC13LTR4bCBteC1hdXRvXCI+XG4gICAgICAgICAgICB7IWlzUmVnaXN0ZXJpbmcgPyAoXG4gICAgICAgICAgICAgIDxQb3J0YWxMb2dpblxuICAgICAgICAgICAgICAgIGVtYWlsPXtlbWFpbH1cbiAgICAgICAgICAgICAgICBzZXRFbWFpbD17c2V0RW1haWx9XG4gICAgICAgICAgICAgICAgcGFzc3dvcmQ9e3Bhc3N3b3JkfVxuICAgICAgICAgICAgICAgIHNldFBhc3N3b3JkPXtzZXRQYXNzd29yZH1cbiAgICAgICAgICAgICAgICBlcnJvcj17ZXJyb3J9XG4gICAgICAgICAgICAgICAgc2V0RXJyb3I9e3NldEVycm9yfVxuICAgICAgICAgICAgICAgIGxvYWRpbmc9e2xvYWRpbmd9XG4gICAgICAgICAgICAgICAgc2V0TG9hZGluZz17c2V0TG9hZGluZ31cbiAgICAgICAgICAgICAgICBzZXRUb2tlbj17c2V0VG9rZW59XG4gICAgICAgICAgICAgICAgc2V0VXNlcj17c2V0VXNlcn1cbiAgICAgICAgICAgICAgICBvblJlZ2lzdGVyPXtvcGVuUmVnaXN0ZXJ9XG4gICAgICAgICAgICAgIC8+XG4gICAgICAgICAgICApIDogKFxuICAgICAgICAgICAgICA8ZGl2PlxuICAgICAgICAgICAgICAgIDxSZWdpc3Rlckd5bSBvbkRvbmU9eygpID0+IHsgc2V0SXNSZWdpc3RlcmluZyhmYWxzZSk7IHNldFNob3dBdXRoKGZhbHNlKTsgfX0gLz5cbiAgICAgICAgICAgICAgICA8ZGl2IGNsYXNzTmFtZT1cIm10LTQgdGV4dC1jZW50ZXJcIj5cbiAgICAgICAgICAgICAgICAgIDxidXR0b24gb25DbGljaz17KCkgPT4gc2V0SXNSZWdpc3RlcmluZyhmYWxzZSl9IGNsYXNzTmFtZT1cInRleHQtc2xhdGUtNDAwIHRleHQtc20gaG92ZXI6dW5kZXJsaW5lXCI+QmFjayB0byBTaWduIEluPC9idXR0b24+XG4gICAgICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgKX1cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgKX1cbiAgICAgIDwvZGl2PlxuICAgIDwvZGl2PlxuICApO1xufVxuXG5leHBvcnQgZGVmYXVsdCBBcHA7XG4iXX0=