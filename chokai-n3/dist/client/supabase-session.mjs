const endpoint = '/api/session';
const request = options => fetch(endpoint,{cache:'no-store',signal:AbortSignal.timeout(9000),...options});

export async function startSupabaseSession(syncBeforeSignOut) {
  const dialog = document.querySelector('#account-dialog');
  const form = document.querySelector('#account-form');
  const message = document.querySelector('#account-status');
  const retry = document.querySelector('#account-retry');
  const signOut = document.querySelector('#account-signout');
  const syncStatus = document.querySelector('#sync-status');

  function open(messageText) {
    message.textContent = messageText;
    if (!dialog.open) dialog.showModal();
  }
  dialog.addEventListener('cancel',event => event.preventDefault());
  retry.onclick = () => location.reload();

  let data;
  try {
    const response = await request();
    if (response.ok || response.status === 503) data = await response.json();
  } catch {
    // The app can continue from the local copy if the network is unavailable.
  }


  if (data?.code) {
    form.hidden = true;
    retry.hidden = false;
    syncStatus.textContent = 'Tạm dừng đồng bộ';
    open(data.code === 'configuration'
      ? 'Trang chưa được cấu hình Supabase. Kiểm tra biến môi trường trên Vercel.'
      : 'Chưa kết nối được Supabase. Bạn có thể tải lại để thử.');
    return;
  }

  const needSignIn = () => {
    form.hidden = false;
    retry.hidden = true;
    signOut.hidden = true;
    syncStatus.textContent = 'Đăng nhập để đồng bộ';
    open('Dùng cùng tài khoản trên hai máy để học tiếp từ chỗ đã dừng.');
  };

  form.addEventListener('submit',async event => {
    event.preventDefault();
    const button = form.querySelector('button[type=submit]');
    if (button.disabled) return;
    button.disabled = true;
    const password = form.elements.password;
    message.textContent = 'Đang đăng nhập…';
    try {
      const response = await request({
        method:'POST',
        headers:{'Content-Type':'application/json'},
        body:JSON.stringify({email:form.elements.email.value,password:password.value})
      });
      if (response.ok) {
        password.value = '';
        location.reload();
        return;
      }
      message.textContent = response.status === 401
        ? 'Kiểm tra email, mật khẩu và tài khoản đã được cấp quyền.'
        : 'Đăng nhập chưa thành công. Thử lại sau.';
    } catch {
      message.textContent = 'Chưa kết nối được. Thử lại khi có mạng.';
    } finally {
      button.disabled = false;
    }
  });

  signOut.onclick = async () => {
    if (signOut.disabled) return;
    signOut.disabled = true;
    try {
      await syncBeforeSignOut();
      const response = await request({method:'DELETE'});
      if (!response.ok) throw new Error('sign-out');
      location.reload();
    } catch {
      syncStatus.textContent = 'Chưa đăng xuất được. Thử lại.';
      signOut.disabled = false;
    }
  };

  if (data?.authenticated) signOut.hidden = false;
  else if (data?.mode === 'supabase') needSignIn();
  return needSignIn;
}
