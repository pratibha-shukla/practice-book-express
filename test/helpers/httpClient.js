async function request(server, { method = 'GET', path = '/', headers, body } = {}) {
  const address = server.address();
  const url = `http://127.0.0.1:${address.port}${path}`;
  const response = await fetch(url, {
    method,
    headers,
    body,
  });

  const text = await response.text();
  let json = null;

  if (text) {
    try {
      json = JSON.parse(text);
    } catch (error) {
      json = null;
    }
  }

  return {
    status: response.status,
    headers: response.headers,
    text,
    json,
  };
}

module.exports = {
  request,
};
