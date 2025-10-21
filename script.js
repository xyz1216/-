// 学生作业上传系统
class HomeworkSystem {
    constructor() {
        this.currentUser = null;
        this.userRole = null;
        this.homeworkData = JSON.parse(localStorage.getItem('homeworkData')) || [];
        this.init();
    }

    init() {
        this.bindEvents();
        this.checkLoginStatus();
    }

    bindEvents() {
        // 角色选择
        document.getElementById('student-btn').addEventListener('click', () => this.switchRole('student'));
        document.getElementById('teacher-btn').addEventListener('click', () => this.switchRole('teacher'));
        
        // 文件上传相关
        const uploadArea = document.getElementById('upload-area');
        const fileInput = document.getElementById('file-input');
        
        uploadArea.addEventListener('click', () => fileInput.click());
        
        uploadArea.addEventListener('dragover', (e) => {
            e.preventDefault();
            uploadArea.classList.add('dragover');
        });
        
        uploadArea.addEventListener('dragleave', () => {
            uploadArea.classList.remove('dragover');
        });
        
        uploadArea.addEventListener('drop', (e) => {
            e.preventDefault();
            uploadArea.classList.remove('dragover');
            if (e.dataTransfer.files.length > 0) {
                this.handleFileSelect(e.dataTransfer.files[0]);
            }
        });
        
        fileInput.addEventListener('change', (e) => {
            if (e.target.files.length > 0) {
                this.handleFileSelect(e.target.files[0]);
            }
        });
        
        // 教师界面搜索和过滤
        document.getElementById('search-student').addEventListener('input', () => this.filterHomework());
        document.getElementById('class-filter').addEventListener('change', () => this.filterHomework());
    }

    switchRole(role) {
        document.querySelectorAll('.role-btn').forEach(btn => btn.classList.remove('active'));
        document.querySelectorAll('.login-form').forEach(form => form.classList.add('hidden'));
        
        if (role === 'student') {
            document.getElementById('student-btn').classList.add('active');
            document.getElementById('student-login').classList.remove('hidden');
        } else {
            document.getElementById('teacher-btn').classList.add('active');
            document.getElementById('teacher-login').classList.remove('hidden');
        }
    }

    loginAsStudent() {
        const studentName = document.getElementById('student-name').value.trim();
        if (!studentName) {
            alert('请输入学生姓名');
            return;
        }
        
        this.currentUser = studentName;
        this.userRole = 'student';
        this.showStudentInterface();
        this.saveLoginStatus();
    }

    loginAsTeacher() {
        const password = document.getElementById('teacher-password').value;
        // 默认教师密码：teacher123，建议在实际部署时修改
        const validPasswords = ['teacher123', 'admin2024', 'school123'];
        if (!validPasswords.includes(password)) {
            alert('教师密码错误，请联系系统管理员');
            return;
        }
        
        this.currentUser = '教师';
        this.userRole = 'teacher';
        this.showTeacherInterface();
        this.saveLoginStatus();
    }

    logout() {
        this.currentUser = null;
        this.userRole = null;
        localStorage.removeItem('loginStatus');
        this.showLoginInterface();
    }

    checkLoginStatus() {
        const loginStatus = localStorage.getItem('loginStatus');
        if (loginStatus) {
            const { user, role } = JSON.parse(loginStatus);
            this.currentUser = user;
            this.userRole = role;
            
            if (role === 'student') {
                this.showStudentInterface();
            } else {
                this.showTeacherInterface();
            }
        }
    }

    saveLoginStatus() {
        localStorage.setItem('loginStatus', JSON.stringify({
            user: this.currentUser,
            role: this.userRole
        }));
    }

    showLoginInterface() {
        document.querySelectorAll('.interface').forEach(iface => iface.classList.add('hidden'));
        document.querySelector('.login-section').style.display = 'block';
    }

    showStudentInterface() {
        document.querySelector('.login-section').style.display = 'none';
        document.querySelectorAll('.interface').forEach(iface => iface.classList.add('hidden'));
        document.getElementById('student-interface').classList.remove('hidden');
        
        document.getElementById('current-student').textContent = this.currentUser;
        this.displayStudentHomework();
    }

    showTeacherInterface() {
        document.querySelector('.login-section').style.display = 'none';
        document.querySelectorAll('.interface').forEach(iface => iface.classList.add('hidden'));
        document.getElementById('teacher-interface').classList.remove('hidden');
        
        this.displayAllHomework();
    }

    handleFileSelect(file) {
        const validTypes = ['application/pdf', 'application/msword', 
                          'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
                          'text/plain', 'image/jpeg', 'image/png'];
        
        if (!validTypes.includes(file.type)) {
            alert('请上传支持的文件格式：PDF, Word, TXT, JPG, PNG');
            return;
        }
        
        if (file.size > 10 * 1024 * 1024) { // 10MB限制
            alert('文件大小不能超过10MB');
            return;
        }
        
        document.getElementById('selected-file').textContent = `已选择：${file.name} (${this.formatFileSize(file.size)})`;
        document.querySelector('.upload-btn').disabled = false;
        this.selectedFile = file;
    }

    uploadHomework() {
        if (!this.selectedFile) {
            alert('请先选择文件');
            return;
        }
        
        const homework = {
            id: Date.now(),
            studentName: this.currentUser,
            fileName: this.selectedFile.name,
            fileSize: this.selectedFile.size,
            uploadTime: new Date().toLocaleString('zh-CN'),
            class: this.getRandomClass(),
            fileData: this.getFilePreview(this.selectedFile)
        };
        
        this.homeworkData.push(homework);
        this.saveHomeworkData();
        
        // 模拟文件上传成功
        this.showMessage('作业上传成功！', 'success');
        
        // 重置上传状态
        document.getElementById('selected-file').textContent = '未选择文件';
        document.querySelector('.upload-btn').disabled = true;
        this.selectedFile = null;
        
        this.displayStudentHomework();
    }

    getRandomClass() {
        const classes = ['初一(1)班', '初一(2)班', '初二(1)班', '初二(2)班'];
        return classes[Math.floor(Math.random() * classes.length)];
    }

    getFilePreview(file) {
        // 在实际应用中，这里应该上传到服务器
        // 这里只返回文件的基本信息作为预览
        return {
            name: file.name,
            type: file.type,
            size: file.size,
            lastModified: file.lastModified
        };
    }

    displayStudentHomework() {
        const studentHomework = this.homeworkData.filter(hw => hw.studentName === this.currentUser);
        const container = document.getElementById('student-homework-list');
        
        if (studentHomework.length === 0) {
            container.innerHTML = '<p class="no-data">暂无作业记录</p>';
            return;
        }
        
        container.innerHTML = studentHomework.map(hw => `
            <div class="homework-item student-info">
                <div class="homework-info">
                    <div class="homework-name">${hw.fileName}</div>
                    <div class="homework-meta">
                        班级：${hw.class} | 上传时间：${hw.uploadTime} | 大小：${this.formatFileSize(hw.fileSize)}
                    </div>
                </div>
                <div class="homework-actions">
                    <button class="download-btn" onclick="homeworkSystem.downloadHomework(${hw.id})">下载</button>
                </div>
            </div>
        `).join('');
    }

    displayAllHomework() {
        const container = document.getElementById('teacher-homework-list');
        
        if (this.homeworkData.length === 0) {
            container.innerHTML = '<p class="no-data">暂无作业记录</p>';
            return;
        }
        
        container.innerHTML = this.homeworkData.map(hw => `
            <div class="homework-item teacher-homework-item">
                <div class="homework-info">
                    <div class="homework-name">${hw.fileName}</div>
                    <div class="homework-meta">
                        学生：${hw.studentName} | 班级：${hw.class} | 上传时间：${hw.uploadTime} | 大小：${this.formatFileSize(hw.fileSize)}
                    </div>
                </div>
                <div class="homework-actions">
                    <button class="download-btn" onclick="homeworkSystem.downloadHomework(${hw.id})">下载</button>
                </div>
            </div>
        `).join('');
    }

    filterHomework() {
        const searchTerm = document.getElementById('search-student').value.toLowerCase();
        const classFilter = document.getElementById('class-filter').value;
        
        const filteredHomework = this.homeworkData.filter(hw => {
            const matchesSearch = hw.studentName.toLowerCase().includes(searchTerm);
            const matchesClass = !classFilter || hw.class === classFilter;
            return matchesSearch && matchesClass;
        });
        
        const container = document.getElementById('teacher-homework-list');
        
        if (filteredHomework.length === 0) {
            container.innerHTML = '<p class="no-data">没有找到匹配的作业</p>';
            return;
        }
        
        container.innerHTML = filteredHomework.map(hw => `
            <div class="homework-item teacher-homework-item">
                <div class="homework-info">
                    <div class="homework-name">${hw.fileName}</div>
                    <div class="homework-meta">
                        学生：${hw.studentName} | 班级：${hw.class} | 上传时间：${hw.uploadTime} | 大小：${this.formatFileSize(hw.fileSize)}
                    </div>
                </div>
                <div class="homework-actions">
                    <button class="download-btn" onclick="homeworkSystem.downloadHomework(${hw.id})">下载</button>
                </div>
            </div>
        `).join('');
    }

    downloadHomework(homeworkId) {
        const homework = this.homeworkData.find(hw => hw.id === homeworkId);
        if (!homework) {
            alert('作业不存在');
            return;
        }
        
        // 在实际应用中，这里应该从服务器下载文件
        // 这里只是模拟下载行为
        alert(`开始下载：${homework.fileName}\n\n（在实际应用中，这里会从服务器下载文件）`);
    }

    formatFileSize(bytes) {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    }

    showMessage(message, type) {
        const messageDiv = document.createElement('div');
        messageDiv.className = type === 'success' ? 'success-message' : 'error-message';
        messageDiv.textContent = message;
        
        const container = document.querySelector('.container');
        container.insertBefore(messageDiv, container.firstChild);
        
        setTimeout(() => {
            messageDiv.remove();
        }, 3000);
    }

    saveHomeworkData() {
        localStorage.setItem('homeworkData', JSON.stringify(this.homeworkData));
    }
}

// 初始化系统
const homeworkSystem = new HomeworkSystem();

// 全局函数供HTML调用
function loginAsStudent() {
    homeworkSystem.loginAsStudent();
}

function loginAsTeacher() {
    homeworkSystem.loginAsTeacher();
}

function logout() {
    homeworkSystem.logout();
}

function uploadHomework() {
    homeworkSystem.uploadHomework();
}