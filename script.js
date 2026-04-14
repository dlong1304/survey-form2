// ================================================
//  script.js  –  FA Survey Form
//  3 phần: JS Interaction | Validation | Mock Data
// ================================================


// ------------------------------------------------
// PHẦN 1: JS INTERACTION – highlight khi chọn
// ------------------------------------------------

// Radio buttons: highlight khi click
document.querySelectorAll('.radio-option').forEach(function(label) {
  label.addEventListener('click', function() {
    // Bỏ selected khỏi tất cả radio trong cùng group
    var groupName = label.querySelector('input').name;
    document.querySelectorAll('input[name="' + groupName + '"]').forEach(function(inp) {
      inp.closest('.radio-option').classList.remove('selected');
    });
    // Đánh dấu selected cho cái đang click
    label.classList.add('selected');
    label.querySelector('input').checked = true;
    // Xóa trạng thái lỗi của group
    document.getElementById('group-recommend').classList.remove('invalid');
  });
});

// Checkboxes: highlight khi click
document.querySelectorAll('.checkbox-option').forEach(function(label) {
  label.addEventListener('click', function() {
    var checkbox = label.querySelector('input[type="checkbox"]');
    // Toggle checked
    checkbox.checked = !checkbox.checked;
    label.classList.toggle('selected', checkbox.checked);
  });
});

// Realtime validation: border đỏ/xanh khi nhập
document.getElementById('name').addEventListener('input', function() {
  validateField('group-name', this.value.trim() !== '');
});

document.getElementById('email').addEventListener('input', function() {
  var emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  validateField('group-email', emailRegex.test(this.value.trim()));
});

document.getElementById('age').addEventListener('input', function() {
  var v = parseInt(this.value);
  if (this.value === '') {
    // Age là optional, xóa trạng thái
    document.getElementById('group-age').classList.remove('valid', 'invalid');
  } else {
    validateField('group-age', !isNaN(v) && v >= 1 && v <= 120);
  }
});

document.getElementById('role').addEventListener('change', function() {
  validateField('group-role', this.value !== '');
});

document.getElementById('comment').addEventListener('input', function() {
  validateField('group-comment', this.value.trim() !== '');
});

// Hàm helper: set valid/invalid class
function validateField(groupId, isValid) {
  var group = document.getElementById(groupId);
  if (isValid) {
    group.classList.add('valid');
    group.classList.remove('invalid');
  } else {
    group.classList.add('invalid');
    group.classList.remove('valid');
  }
  return isValid;
}


// ------------------------------------------------
// PHẦN 2: HANDLE EVENTS & FORM SUBMIT
// ------------------------------------------------

document.getElementById('surveyForm').addEventListener('submit', function(e) {
  // Ngăn form submit mặc định (reload trang)
  e.preventDefault();

  var isFormValid = true;

  // Validate Name
  var name = document.getElementById('name').value.trim();
  if (name === '') {
    validateField('group-name', false);
    isFormValid = false;
  }

  // Validate Email
  var email = document.getElementById('email').value.trim();
  var emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    validateField('group-email', false);
    isFormValid = false;
  }

  // Validate Age (optional nhưng nếu nhập thì phải hợp lệ)
  var ageVal = document.getElementById('age').value;
  if (ageVal !== '') {
    var age = parseInt(ageVal);
    if (isNaN(age) || age < 1 || age > 120) {
      validateField('group-age', false);
      isFormValid = false;
    }
  }

  // Validate Role
  var role = document.getElementById('role').value;
  if (role === '') {
    validateField('group-role', false);
    isFormValid = false;
  }

  // Validate Recommend (radio)
  var recommend = document.querySelector('input[name="recommend"]:checked');
  if (!recommend) {
    document.getElementById('group-recommend').classList.add('invalid');
    document.getElementById('err-recommend').style.display = 'block';
    isFormValid = false;
  } else {
    document.getElementById('group-recommend').classList.remove('invalid');
    document.getElementById('err-recommend').style.display = 'none';
  }

  // Validate Comment (không được để trống)
  var comment = document.getElementById('comment').value.trim();
  if (comment === '') {
    validateField('group-comment', false);
    isFormValid = false;
  }

  // Nếu có lỗi thì dừng lại
  if (!isFormValid) {
    return;
  }

  // Lấy checkboxes
  var checkedBoxes = [];
  document.querySelectorAll('input[name="improve"]:checked').forEach(function(cb) {
    checkedBoxes.push(cb.closest('.checkbox-option').textContent.trim());
  });

  // Thu thập data
  var formData = {
    name:      name,
    email:     email,
    age:       ageVal === '' ? 'Not provided' : ageVal,
    role:      role,
    recommend: recommend.value,
    improve:   checkedBoxes.length > 0 ? checkedBoxes.join(', ') : 'None selected',
    comment:   comment
  };

  // Hiển thị data lên trang
  displayResult(formData);
});

// Hiển thị kết quả sau submit
function displayResult(data) {
  var labels = {
    name:      'Name',
    email:     'Email',
    age:       'Age',
    role:      'Role',
    recommend: 'Recommend FA?',
    improve:   'Wants to improve',
    comment:   'Comment'
  };

  var html = '';
  for (var key in data) {
    html += '<div class="result-row">'
          +   '<span class="result-key">' + labels[key] + '</span>'
          +   '<span class="result-val">' + data[key] + '</span>'
          + '</div>';
  }

  document.getElementById('resultContent').innerHTML = html;

  // Ẩn form, hiện result
  document.getElementById('surveyForm').style.display = 'none';
  document.getElementById('resultCard').style.display  = 'block';

  // Scroll xuống result
  document.getElementById('resultCard').scrollIntoView({ behavior: 'smooth' });
}

// Nút "Submit Another Response"
document.getElementById('btnReset').addEventListener('click', function() {
  // Reset form
  document.getElementById('surveyForm').reset();

  // Bỏ tất cả valid/invalid classes
  document.querySelectorAll('.field-group').forEach(function(g) {
    g.classList.remove('valid', 'invalid');
  });

  // Bỏ selected radio/checkbox
  document.querySelectorAll('.radio-option, .checkbox-option').forEach(function(el) {
    el.classList.remove('selected');
  });

  // Ẩn result, hiện form lại
  document.getElementById('resultCard').style.display  = 'none';
  document.getElementById('surveyForm').style.display  = 'block';

  window.scrollTo({ top: 0, behavior: 'smooth' });
});


// ------------------------------------------------
// PHẦN 3: FETCH & RENDER MOCK DATA
// ------------------------------------------------

// Mock JSON data (giả lập fetch từ API)
var mockSuggestionsData = {
  suggestions: [
    {
      id: 1,
      icon: "💻",
      title: "More hands-on coding projects",
      description: "Students want more real-world projects that simulate actual job tasks, especially in front-end and back-end development.",
      tag: "Most Requested"
    },
    {
      id: 2,
      icon: "🤖",
      title: "Expand AI & Machine Learning content",
      description: "Many learners are interested in AI tools and ML fundamentals. Adding practical exercises would greatly improve satisfaction.",
      tag: "Trending"
    },
    {
      id: 3,
      icon: "🎤",
      title: "Improve presentation & soft skills",
      description: "Technical skills alone aren't enough. Students want workshops on communication, teamwork, and presenting technical work.",
      tag: "Popular"
    },
    {
      id: 4,
      icon: "📱",
      title: "Mobile-first project tracks",
      description: "Responsive design and mobile development are highly requested. A dedicated mobile track would fill a major gap.",
      tag: "New"
    },
    {
      id: 5,
      icon: "🔧",
      title: "More back-end & DevOps content",
      description: "Learners want deeper coverage of Node.js, databases, Docker, and deployment workflows to become more well-rounded developers.",
      tag: "Popular"
    }
  ]
};

// Hàm giả lập fetch (dùng Promise thay vì gọi URL thật)
function fetchMockData() {
  return new Promise(function(resolve) {
    // Giả lập delay mạng 1.2 giây
    setTimeout(function() {
      resolve(mockSuggestionsData);
    }, 1200);
  });
}

// Hàm render suggestions ra DOM
function renderSuggestions(data) {
  var container = document.getElementById('suggestionsList');
  var html = '';

  data.suggestions.forEach(function(item) {
    html += '<div class="suggestion-item">'
          +   '<div class="sug-icon">' + item.icon + '</div>'
          +   '<div>'
          +     '<div class="sug-title">' + item.title + '</div>'
          +     '<div class="sug-desc">'  + item.description + '</div>'
          +     '<span class="sug-tag">'  + item.tag + '</span>'
          +   '</div>'
          + '</div>';
  });

  container.innerHTML = html;
}

// Gọi fetch khi trang load
fetchMockData()
  .then(function(data) {
    renderSuggestions(data);
  })
  .catch(function(err) {
    document.getElementById('suggestionsList').innerHTML =
      '<p style="color:#f87171;">Failed to load suggestions.</p>';
    console.error(err);
  });