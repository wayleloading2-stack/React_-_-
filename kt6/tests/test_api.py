import json
import os
from datetime import date, timedelta
from secrets import token_hex
from urllib.error import HTTPError
from urllib.parse import urlencode
from urllib.request import ProxyHandler, Request, build_opener

port = int(os.getenv("TEST_PORT", "8000"))
base_url = f"http://127.0.0.1:{port}/api"
client = build_opener(ProxyHandler({}))


def request(method, path, status=200, token="", body=None):
    headers = {"Content-Type": "application/json"}
    if token:
        headers["Authorization"] = "Bearer " + token
    data = json.dumps(body).encode() if body is not None else None
    req = Request(base_url + path, data=data, headers=headers, method=method)
    try:
        response = client.open(req, timeout=10)
    except HTTPError as error:
        response = error
    with response:
        if response.status != status:
            raise AssertionError(f"{method} {path} — ожидался код {status}, получен {response.status}")
        return json.load(response)


def new_user(name):
    login = {"email": token_hex(8) + "@example.com", "password": token_hex(12)}
    form = dict(login, name=name)
    account = request("POST", "/auth/register", 201, body=form)
    assert account["email"] == login["email"] and account["name"] == name
    assert "password" not in account and "passwordHash" not in account
    request("POST", "/auth/register", 409, body=form)
    request("POST", "/auth/login", 401, body=dict(login, password="WrongPass1"))
    session = request("POST", "/auth/login", body=login)
    token = session["token"]
    assert token.count(".") == 2
    assert session["user"] == account == request("GET", "/auth/me", token=token)
    return token


def day(offset):
    return (date.today() + timedelta(days=offset)).isoformat()


def hotels(**filters):
    return request("GET", "/hotels?" + urlencode(filters))


def test_api():
    request("GET", "/auth/me", 401)
    request("GET", "/bookings", 401)
    first = new_user("Али")
    second = new_user("Анна")
    print("Регистрация, вход и проверка профиля прошли успешно.")

    catalog = hotels()
    available = hotels(checkIn=day(30), checkOut=day(34), guests=2)
    hotel = next(h for h in available if h["capacity"] < 6)
    hotel_id = hotel["id"]
    assert hotel == request("GET", f"/hotels/{hotel_id}")
    assert hotels(city=hotel["city"]) == [h for h in catalog if h["city"] == hotel["city"]]
    assert hotels(guests=4) == [h for h in catalog if h["capacity"] >= 4]
    request("GET", "/hotels/0", 404)
    request("GET", "/hotels?guests=7", 422)
    request("GET", "/hotels?checkIn=" + day(30), 400)
    print("Каталог, карточка отеля и фильтры работают.")

    form = {"hotelId": hotel_id, "checkIn": day(30), "checkOut": day(32), "guests": 2}
    request("POST", "/bookings", 401, body=form)
    request("POST", "/bookings", 400, first, dict(form, guests=hotel["capacity"] + 1))
    for start, end in [(-1, 1), (30, 30), (32, 30), (30, 61)]:
        request("POST", "/bookings", 400, first, dict(form, checkIn=day(start), checkOut=day(end)))
    print("Сервер отклонил неверные даты и превышение вместимости.")

    booking = request("POST", "/bookings", 201, first, form)
    path = "/bookings/" + str(booking["id"])
    assert booking["total"] == 2 * hotel["price"]
    assert booking["hotel"] == hotel
    assert request("GET", "/bookings", token=first) == [booking]
    assert request("GET", "/bookings", token=second) == []
    request("DELETE", path, 401)
    request("DELETE", path, 404, second)
    request("POST", "/bookings", 409, first, form)
    request("POST", "/bookings", 409, second, form)
    request("POST", "/bookings", 409, second, dict(form, checkIn=day(31), checkOut=day(33)))
    assert hotel not in hotels(checkIn=day(30), checkOut=day(32))
    assert hotel in hotels(checkIn=day(32), checkOut=day(34))

    adjacent = dict(form, checkIn=day(32), checkOut=day(34))
    other = request("POST", "/bookings", 201, second, adjacent)
    other_path = "/bookings/" + str(other["id"])
    assert request("GET", "/bookings", token=second) == [other]
    request("DELETE", other_path, 404, first)
    request("DELETE", path, token=first)
    assert request("GET", "/bookings", token=first) == []
    assert request("GET", "/bookings", token=second) == [other]
    assert hotel in hotels(checkIn=day(30), checkOut=day(32))
    request("DELETE", other_path, token=second)
    print("Цена, занятость, соседние даты и отмена своих броней проверены.")

    for token in [first, second]:
        request("POST", "/auth/logout", token=token)
        request("GET", "/auth/me", 401, token)
        request("GET", "/bookings", 401, token)
    print("После выхода оба JWT отклонены. Все проверки прошли.")


if __name__ == "__main__":
    test_api()
