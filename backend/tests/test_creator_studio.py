"""Backend tests for Creator Studio API: clients, content, revisions, analytics, seed."""
import os
import pytest
import requests

BASE_URL = os.environ.get("REACT_APP_BACKEND_URL", "https://creator-hub-1179.preview.emergentagent.com").rstrip("/")
API = f"{BASE_URL}/api"


@pytest.fixture(scope="session")
def s():
    sess = requests.Session()
    sess.headers.update({"Content-Type": "application/json"})
    return sess


# ---------- Health & Seed ----------
def test_root(s):
    r = s.get(f"{API}/")
    assert r.status_code == 200
    assert "message" in r.json()


def test_seed_idempotent(s):
    r1 = s.post(f"{API}/seed")
    assert r1.status_code == 200
    d1 = r1.json()
    assert "seeded" in d1
    # second call must return seeded=False
    r2 = s.post(f"{API}/seed")
    assert r2.status_code == 200
    assert r2.json()["seeded"] is False


# ---------- Clients CRUD ----------
class TestClients:
    def test_list(self, s):
        r = s.get(f"{API}/clients")
        assert r.status_code == 200
        data = r.json()
        assert isinstance(data, list)
        if data:
            assert "_id" not in data[0]
            assert "id" in data[0]

    def test_create_get_update_delete(self, s):
        payload = {"name": "TEST_Client", "company": "TEST_Co", "project": "TEST_Proj",
                   "status": "in_progress", "priority": "high", "amount": 1000.0,
                   "payment_status": "unpaid"}
        r = s.post(f"{API}/clients", json=payload)
        assert r.status_code == 200
        c = r.json()
        cid = c["id"]
        assert c["name"] == "TEST_Client"
        assert c["amount"] == 1000.0
        assert "_id" not in c

        # verify in list
        all_c = s.get(f"{API}/clients").json()
        assert any(x["id"] == cid for x in all_c)

        # update
        r = s.put(f"{API}/clients/{cid}", json={"status": "completed", "amount": 2500.0})
        assert r.status_code == 200
        upd = r.json()
        assert upd["status"] == "completed"
        assert upd["amount"] == 2500.0
        assert upd["name"] == "TEST_Client"  # unchanged

        # delete
        r = s.delete(f"{API}/clients/{cid}")
        assert r.status_code == 200
        # verify gone
        r = s.put(f"{API}/clients/{cid}", json={"status": "completed"})
        assert r.status_code == 404

    def test_update_404(self, s):
        r = s.put(f"{API}/clients/nonexistent-id", json={"status": "completed"})
        assert r.status_code == 404

    def test_delete_404(self, s):
        r = s.delete(f"{API}/clients/nonexistent-id")
        assert r.status_code == 404


# ---------- Content CRUD ----------
class TestContent:
    def test_list(self, s):
        r = s.get(f"{API}/content")
        assert r.status_code == 200
        data = r.json()
        assert isinstance(data, list)
        if data:
            assert "_id" not in data[0]

    def test_full_crud(self, s):
        payload = {"title": "TEST_Reel", "type": "reel", "platform": "instagram",
                   "scheduled_date": "2026-02-15", "status": "idea", "hook": "TEST hook"}
        r = s.post(f"{API}/content", json=payload)
        assert r.status_code == 200
        item = r.json()
        cid = item["id"]
        assert item["title"] == "TEST_Reel"
        assert item["uploaded"] is False

        r = s.put(f"{API}/content/{cid}", json={"status": "published", "uploaded": True})
        assert r.status_code == 200
        assert r.json()["status"] == "published"
        assert r.json()["uploaded"] is True

        r = s.delete(f"{API}/content/{cid}")
        assert r.status_code == 200


# ---------- Revisions CRUD ----------
class TestRevisions:
    def test_list(self, s):
        r = s.get(f"{API}/revisions")
        assert r.status_code == 200
        data = r.json()
        assert isinstance(data, list)
        if data:
            assert "_id" not in data[0]
            assert "versions" in data[0]

    def test_create_auto_v1_and_add_version(self, s):
        payload = {"title": "TEST_Rev", "client_name": "TEST", "project": "TEST",
                   "request": "Adjust pacing", "status": "pending", "priority": "high"}
        r = s.post(f"{API}/revisions", json=payload)
        assert r.status_code == 200
        rev = r.json()
        rid = rev["id"]
        assert len(rev["versions"]) == 1
        assert rev["versions"][0]["version"] == 1

        # status change
        r = s.put(f"{API}/revisions/{rid}", json={"status": "in_review"})
        assert r.status_code == 200
        assert r.json()["status"] == "in_review"

        # add new version
        r = s.put(f"{API}/revisions/{rid}", json={"add_version_note": "v2 note", "add_version_url": "http://x/v2.mp4"})
        assert r.status_code == 200
        rev2 = r.json()
        assert len(rev2["versions"]) == 2
        assert rev2["versions"][1]["version"] == 2
        assert rev2["versions"][1]["note"] == "v2 note"

        # add another version (note only)
        r = s.put(f"{API}/revisions/{rid}", json={"add_version_note": "v3", "status": "approved"})
        assert r.status_code == 200
        rev3 = r.json()
        assert len(rev3["versions"]) == 3
        assert rev3["status"] == "approved"

        # cleanup
        r = s.delete(f"{API}/revisions/{rid}")
        assert r.status_code == 200


# ---------- Analytics ----------
class TestAnalytics:
    def test_overview_shape(self, s):
        r = s.get(f"{API}/analytics/overview")
        assert r.status_code == 200
        d = r.json()
        assert "summary" in d and "daily" in d and "platforms" in d and "top_content" in d
        assert len(d["daily"]) == 31
        assert len(d["platforms"]) == 4
        assert len(d["top_content"]) == 5
        assert d["summary"]["total_views"] > 0
        assert "current_followers" in d["summary"]
