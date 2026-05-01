import { auth } from './firebase-config.js';
import { 
    createUserWithEmailAndPassword, 
    signInWithEmailAndPassword,
    fetchSignInMethodsForEmail 
} from "https://www.gstatic.com/firebasejs/10.8.0/firebase-auth.js";

(function() {
    emailjs.init("2NFmKB2jDyx70OTFq"); 
})();

let generatedCode = null;
let currentMode = ''; 

const errorBlock = document.getElementById('auth-error');
const confirmSection = document.getElementById('confirm-section');
const signUpBtn = document.getElementById('signUpBtn');
const signInBtn = document.getElementById('signInBtn');
const verifyBtn = document.getElementById('verifyBtn');

function showError(msg) {
    errorBlock.innerText = msg;
    errorBlock.classList.add('active');
}

function hideError() {
    errorBlock.innerText = "";
    errorBlock.classList.remove('active');
}

async function sendMail(email) {
    generatedCode = Math.floor(100000 + Math.random() * 900000);
    return emailjs.send('service_6asvew4', 'template_oy0f56v', {
        to_email: email,
        code: generatedCode
    });
}

function hideAuthButtons() {
    signUpBtn.style.setProperty('display', 'none', 'important');
    signInBtn.style.setProperty('display', 'none', 'important');
}

signUpBtn.onclick = async () => {
    const email = document.getElementById('email').value.trim();
    const pass = document.getElementById('password').value;
    hideError();

    if (!email || pass.length < 6) return showError("Email и пароль (мин. 6 симв.)");

    signUpBtn.disabled = true;
    signUpBtn.innerText = "Проверка...";

    try {
        const methods = await fetchSignInMethodsForEmail(auth, email);
        
        if (methods.length > 0) {
            showError("Эта почта уже занята!");
            signUpBtn.disabled = false;
            signUpBtn.innerText = "Регистрация";
            return;
        }

        await sendMail(email);
        currentMode = 'signup';
        
        hideAuthButtons();
        confirmSection.classList.add('active');
        
    } catch (e) {
        showError("Ошибка: " + e.message);
        signUpBtn.disabled = false;
        signUpBtn.innerText = "Регистрация";
    }
};

signInBtn.onclick = async () => {
    const email = document.getElementById('email').value.trim();
    const pass = document.getElementById('password').value;
    hideError();

    if (!email || !pass) return showError("Введите данные");

    signInBtn.disabled = true;
    signInBtn.innerText = "Проверка...";

    try {
        await signInWithEmailAndPassword(auth, email, pass);
        await sendMail(email);
        currentMode = 'login';
        
        hideAuthButtons();
        confirmSection.classList.add('active');
    } catch (e) {
        showError("Неверная почта или пароль");
        signInBtn.disabled = false;
        signInBtn.innerText = "Войти";
    }
};

verifyBtn.onclick = async () => {
    const userCode = document.getElementById('confirm-code-input').value.trim();
    const email = document.getElementById('email').value.trim();
    const pass = document.getElementById('password').value;

    if (userCode != generatedCode) return showError("Неверный код!");

    verifyBtn.disabled = true;
    verifyBtn.innerText = "Вход...";

    try {
        if (currentMode === 'signup') {
            await createUserWithEmailAndPassword(auth, email, pass);
        }
        window.location.href = 'profile.html';
    } catch (e) {
        showError("Ошибка: " + e.message);
        verifyBtn.disabled = false;
        verifyBtn.innerText = "Подтвердить";
    }
};