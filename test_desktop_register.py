import unittest, subprocess, sys, tempfile, os, socket, time, urllib.request, urllib.error, json, re, pathlib
class RegisterTest(unittest.TestCase):
    def test_local_storage(self):
        with tempfile.TemporaryDirectory() as d:
            with socket.socket() as s:
                s.bind(('127.0.0.1',0)); port=s.getsockname()[1]
            env=dict(os.environ,LOCALAPPDATA=d)
            cmd=[sys.executable,'Desktop_Register.py','--client','QA','--port',str(port),'--no-browser']
            base=f'http://127.0.0.1:{port}'
            def start():
                proc=subprocess.Popen(cmd,env=env)
                for _ in range(100):
                    try:
                        with urllib.request.urlopen(base,timeout=1) as r: return proc,r.read().decode()
                    except OSError: time.sleep(.1)
                proc.terminate(); proc.wait(); self.fail('Server failed to start')
            def stop(proc):
                proc.terminate(); proc.wait(timeout=10)
            def call(token=None,body=None):
                headers={'Content-Type':'application/json'}
                if token: headers['X-Register-Token']=token
                req=urllib.request.Request(base+'/api/state',headers=headers,data=None if body is None else json.dumps(body).encode())
                with urllib.request.urlopen(req,timeout=5) as r: return json.load(r)
            proc,html=start()
            try:
                token=re.search(r'const desktopToken = "([a-f0-9]+)"',html).group(1)
                self.assertIn('desktopStore.getItem(key)',html)
                with self.assertRaises(urllib.error.HTTPError) as e: call()
                self.assertEqual(e.exception.code,403)
                self.assertEqual(call(token)['version'],0)
                body=json.dumps({'test':'persist'})
                self.assertEqual(call(token,{'body':body,'version':0})['version'],1)
                with self.assertRaises(urllib.error.HTTPError) as e: call(token,{'body':body,'version':0})
                self.assertEqual(e.exception.code,409)
            finally: stop(proc)
            proc,html=start()
            try:
                token=re.search(r'const desktopToken = "([a-f0-9]+)"',html).group(1)
                self.assertEqual(call(token)['body'],body)
                self.assertTrue(list(pathlib.Path(d).rglob('backup-*.sqlite3')))
            finally: stop(proc)
if __name__=='__main__': unittest.main()
